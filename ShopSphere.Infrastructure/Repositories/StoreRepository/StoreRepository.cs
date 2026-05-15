using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Application.Interfaces.StoreInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.StoreRepository
{
	public class StoreRepository : IStoreRepository
	{
		private readonly ShopSphereDbContext _db;
		public StoreRepository(ShopSphereDbContext db) => _db = db;

		public Task<bool> SellerExistsAsync(Guid sellerId)
			=> _db.Sellers.AnyAsync(s => s.SellerId == sellerId);
		public async Task<string?> GetSellerStatusAsync(Guid sellerId)
		{
			// Navigates through the Seller to the User to find the status
			return await _db.Sellers
				.AsNoTracking()
				.Where(s => s.SellerId == sellerId)
				.Select(s => s.User.SellerApprovalStatus)
				.FirstOrDefaultAsync();
		}
		public Task<bool> SellerHasStoreAsync(Guid sellerId) =>
			_db.SellerStores.AsNoTracking().AnyAsync(s => s.SellerId == sellerId);
		public async Task<bool> CategoryExistsByNameAsync(string categoryName)
		{
			return await _db.Categories
				.AsNoTracking()
				.AnyAsync(c => c.Name.ToLower() == categoryName.ToLower() && !c.IsDeleted);
		}
		public Task<SellerStore?> GetByIdAsync(Guid storeId)
			=> _db.SellerStores.AsNoTracking().FirstOrDefaultAsync(st => st.StoreId == storeId);

		public async Task<IReadOnlyList<SellerStore>> GetAllAsync()
			=> await _db.SellerStores.AsNoTracking().OrderBy(st => st.StoreId).ToListAsync();

		public async Task<PagedResult<SellerStore>> GetAllPagedAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : (size > 200 ? 200 : size);

			var q = _db.SellerStores
			   .Include(s => s.Seller)
			   .AsNoTracking();
			
			var total = await q.CountAsync();
			var items = await q.OrderBy(st => st.StoreId)
							   .Skip(page * size)
							   .Take(size)
							   .ToListAsync();

			return new PagedResult<SellerStore>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}

		public async Task<PagedResult<SellerStore>> GetActivePagedAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : (size > 200 ? 200 : size);
			var active = StoreStatus.Active.ToString();
			var q = _db.SellerStores
						.AsNoTracking()
						.Where(st => st.Status == active);
			var total = await q.CountAsync();
			var items = await q.OrderBy(st => st.StoreId)
							   .Skip(page * size)
							   .Take(size)
							   .ToListAsync();
			return new PagedResult<SellerStore>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}
		public async Task<IReadOnlyList<SellerStore>> GetActiveAsync()
		{
			var active = StoreStatus.Active.ToString();
			return await _db.SellerStores
				.AsNoTracking()
				.Where(st => st.Status == active)
				.OrderBy(st => st.StoreId)
				.ToListAsync();
		}

		public async Task<SellerStore> AddAsync(SellerStore entity)
		{
			_db.SellerStores.Add(entity);
			await _db.SaveChangesAsync();
			return entity;
		}

		public async Task UpdateAsync(SellerStore entity)
		{
			// The entity is already tracked because it was fetched in the Service.
			// Calling Update ensures EF knows the state has changed.
			_db.SellerStores.Update(entity);
			await _db.SaveChangesAsync();
		}
		public async Task AdminUpdateAsync(Guid storeId, StoreAdminUpdateDTO dto)
		{
			// 1. Fetch the entity (Must NOT be AsNoTracking so we can save changes)
			var store = await _db.SellerStores.FirstOrDefaultAsync(st => st.StoreId == storeId);
			if (store is null)
				throw new KeyNotFoundException($"StoreID {storeId} not found.");
			// 2. Manually map only CategoryFocus and Status
			// We check for null/HasValue so we don't overwrite existing data with nulls
			if (dto.CategoryFocus != null)
			{
				store.CategoryFocus = dto.CategoryFocus;
			}

			if (dto.Status.HasValue)
			{
				// Convert Enum to String for the database
				store.Status = dto.Status.Value.ToString();
			}

			// 3. Save changes
			// EF detects exactly which columns changed and updates only those.
			await _db.SaveChangesAsync();
		}
		public async Task DeactivateAllBySellerIdAsync(Guid sellerId)
		{
			
			// Fetch them so EF tracks them
			var stores = await _db.SellerStores.Where(st => st.SellerId == sellerId).ToListAsync();
			foreach (var store in stores)
			{
				store.Status = StoreStatus.Inactive.ToString();
			}
			// This will now trigger your DbContext sync logic for the STORES!
			await _db.SaveChangesAsync();

		}

		public async Task ActivateAllBySellerIdAsync(Guid sellerId)
		{
			
			var stores = await _db.SellerStores.Where(st => st.SellerId == sellerId).ToListAsync();
			foreach (var store in stores)
			{
				store.Status = StoreStatus.Active.ToString();
			}
			await _db.SaveChangesAsync(); // Triggers DbContext Sync
		}
		public async Task<bool> UserExistsAsync(Guid userId)
			=> await _db.Users.AnyAsync(u => u.UserId == userId);

		public async Task<bool> HasUserOrderedProductAsync(Guid userId, Guid productId)
		{
			// Verifies if the user has a record in OrderItems for this specific product
			return await _db.OrderItems
				.AnyAsync(oi => oi.ProductId == productId && oi.Order.CustomerId == userId);
		}
		public async Task<SellerStore?> GetStoreByProductIdAsync(Guid productId)
		{
			return await _db.Products
				.AsNoTracking()
				.Where(p => p.ProductId == productId)
				.SelectMany(p => p.Seller.SellerStores)
				.FirstOrDefaultAsync();
		}
		public async Task UpdateStoreRatingByProductAsync(Guid productId, double newRatingValue)
		{
			// 1. Find the store via Product -> Seller -> SellerStore
			var store = await _db.Products
				.Where(p => p.ProductId == productId)
				.SelectMany(p => p.Seller.SellerStores)
				.FirstOrDefaultAsync();
			if (store == null)
				throw new KeyNotFoundException("No store found associated with this product.");
			// 2. Moving Average Calculation
			// NewAvg = ((CurrentAvg * Count) + NewRating) / (Count + 1)
			double currentAvg = (double)(store.Rating ?? 0);
			int currentCount = store.ReviewCount;
			double updatedAvg = ((currentAvg * currentCount) + newRatingValue) / (currentCount + 1);
			// 3. Update the Store Entity
			store.Rating = (decimal)Math.Round(updatedAvg, 2);
			store.ReviewCount = currentCount + 1;
			await _db.SaveChangesAsync();
		}
		
	}
}