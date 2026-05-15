using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.Interfaces.SellerInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.SellerRepository
{
	public class SellerRepository : ISellerRepository
	{
		private readonly ShopSphereDbContext _db;
		public SellerRepository(ShopSphereDbContext db) => _db = db;

		public Task<Seller?> GetByIdAsync(Guid id)
			=> _db.Sellers.AsNoTracking().FirstOrDefaultAsync(s => s.SellerId == id);

		public async Task<Seller> GetSellerAsync(Guid id)
		{
			var seller = await _db.Sellers.FirstOrDefaultAsync(s => s.UserId == id);
			if (seller == null) return null;
			return seller;
		}
		public async Task<IReadOnlyList<Seller>> GetAllAsync()
			=> await _db.Sellers.AsNoTracking().OrderBy(s => s.SellerId).ToListAsync();
		public async Task<IReadOnlyList<Seller>> GetApprovedAsync()
		{
			var approved = SellerComplianceStatus.Approved.ToString();
			return await _db.Sellers
				.AsNoTracking()
				.Where(s => s.ComplianceStatus == approved)
				.OrderBy(s => s.StoreName)
				.ToListAsync();
		}
		public async Task<PagedResult<Seller>> GetAllPagedAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : (size > 200 ? 200 : size);

			var q = _db.Sellers.AsNoTracking();
			var total = await q.CountAsync();
			var items = await q.OrderBy(s => s.SellerId)
							   .Skip(page * size)
							   .Take(size)
							   .ToListAsync();
		   

			return new PagedResult<Seller>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}

		public async Task<PagedResult<Seller>> GetApprovedPagedAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : (size > 200 ? 200 : size);

			var approved = SellerComplianceStatus.Approved.ToString();

			var q = _db.Sellers
						.AsNoTracking()
						.Where(s => s.ComplianceStatus == approved);

			var total = await q.CountAsync();
			var items = await q.OrderBy(s => s.SellerId)
							   .Skip(page * size)
							   .Take(size)
							   .ToListAsync();

			return new PagedResult<Seller>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}
		public async Task<IEnumerable<object>> GetPendingWithUserNamesAsync()
		{
			

			return await _db.Sellers
				.AsNoTracking()
				.Join(_db.Users,
					  seller => seller.UserId, 
					  user => user.UserId,
					  (seller, user) => new
					  {
						  seller.SellerId,
						  seller.StoreName,
						  seller.ComplianceStatus,
						  SellerName = user.Name ,
						  email = user.Email

					  })
				.ToListAsync();
		}
		public Task<bool> UserExistsAsync(Guid userId)
				=> _db.Users.AnyAsync(u => u.UserId == userId);


		public Task<bool> UserHasSellerAsync(Guid userId) =>
			_db.Sellers.AsNoTracking().AnyAsync(s => s.UserId == userId);

		public async Task<bool> IsUserVerifiedAsync(Guid userId)
		{
			return await _db.Users
				.AnyAsync(u => u.UserId == userId && u.IsVerfied == true);
		}
		public async Task<Seller> AddAsync(Seller seller)
		{
			_db.Sellers.Add(seller);
			await _db.SaveChangesAsync();
			return seller;
		}
		public async Task UpdateStoreNameAsync(Guid sellerId, string? storeName)
		{
			// Use ExecuteUpdate for better performance (no need to fetch the entity first)
			var affected = await _db.Sellers
				.Where(s => s.SellerId == sellerId)
				.ExecuteUpdateAsync(setters => setters.SetProperty(s => s.StoreName, storeName));

			if (affected == 0) throw new KeyNotFoundException($"SellerID {sellerId} not found.");
		}

		public async Task UpdateAdminAsync(Guid sellerId, string? storeName, SellerComplianceStatus? complianceStatus)
		{
			var seller = await _db.Sellers.FirstOrDefaultAsync(s => s.SellerId == sellerId);
			if (seller == null) throw new KeyNotFoundException($"Seller {sellerId} not found.");

			if (storeName != null)
				seller.StoreName = storeName;

			if (complianceStatus.HasValue)
				seller.ComplianceStatus = complianceStatus.Value.ToString();

			// This will now trigger your ShopSphereDbContext.SaveChangesAsync() logic!
			await _db.SaveChangesAsync();
		}
		public async Task UpdateUserRoleAsync(Guid userId, string newRole)
		{
			await _db.Users
				.Where(u => u.UserId == userId)
				.ExecuteUpdateAsync(setters => setters.SetProperty(u => u.Role, newRole));
		}
		
		public Task<int> SaveChangesAsync()
			=> _db.SaveChangesAsync();

	}
}