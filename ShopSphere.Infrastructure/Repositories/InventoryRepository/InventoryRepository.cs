using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Infrastructure.Data;
using ShopSphere.Domain.Entities;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.DTO.Common;

namespace ShopSphere.Infrastructure.Repositories.InventoryRepository
{
	public class InventoryRepository(ShopSphereDbContext db) : IInventoryRepository
	{
		private readonly ShopSphereDbContext _db = db;

		public Task<bool> ProductExistsAsync(Guid productId) =>
			_db.Products.AnyAsync(p => p.ProductId == productId);

		public Task<bool> SellerExistsAsync(Guid sellerId) =>
			_db.Sellers.AnyAsync(s => s.SellerId == sellerId);
		public Task<bool> IsProductOwnedBySellerAsync(Guid productId, Guid sellerId) =>
			_db.Products.AnyAsync(p => p.ProductId == productId && p.SellerId == sellerId);
		public Task<bool> ExistsAsync(Guid productId, Guid sellerId) =>
			_db.Inventories.AnyAsync(i => i.ProductId == productId && i.SellerId == sellerId);

		public Task<Inventory?> GetByProductIdAsync(Guid productId) =>
			_db.Inventories
			   .AsNoTracking()
			   .FirstOrDefaultAsync(i => i.ProductId == productId);

		public async Task AddAsync(Inventory entity) =>
			await _db.Inventories.AddAsync(entity);

		public Task<Inventory?> GetByIdAsync(Guid id) =>
			_db.Inventories
			   .AsNoTracking()
			   .FirstOrDefaultAsync(i => i.InventoryId == id);
		public async Task<IEnumerable<Inventory>> GetAllBySellerAsync(Guid sellerId)
		{
			return await _db.Inventories
				.AsNoTracking()
				.Where(i => i.SellerId == sellerId)
				.ToListAsync();
		}
		public Task<Inventory?> GetByProductAndSellerAsync(Guid productId, Guid sellerId) =>
			_db.Inventories
			   .AsNoTracking()
			   .FirstOrDefaultAsync(i => i.ProductId == productId && i.SellerId == sellerId);

		public async Task<Inventory?> GetByProductAndSellerForUpdateAsync(Guid productId, Guid sellerId)
		{
			return await _db.Inventories
				.FirstOrDefaultAsync(i => i.ProductId == productId && i.SellerId == sellerId);
		}

		public async Task<PagedResult<Inventory>> ListAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : size;

			var q = _db.Inventories.AsNoTracking();
			var total = await q.CountAsync();

			var skip = page * size;
			var items = await q.OrderBy(i => i.InventoryId)
							   .Skip(skip)
							   .Take(size)
							   .ToListAsync();

			return new PagedResult<Inventory>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}

		public async Task<PagedResult<Inventory>> ListLowStockAsync(int page, int size)
		{
			page = page < 0 ? 0 : page;
			size = size <= 0 ? 10 : size;

			var q = _db.Inventories
					   .AsNoTracking()
					   .Where(i => (i.AvailableQuantity ?? 0) <= (i.ReorderThreshold ?? 0));

			var total = await q.CountAsync();
			var skip = page * size;

			var items = await q.OrderBy(i => i.AvailableQuantity ?? 0)
							   .ThenBy(i => i.InventoryId)
							   .Skip(skip)
							   .Take(size)
							   .ToListAsync();

			return new PagedResult<Inventory>
			{
				Page = page,
				Size = size,
				Total = total,
				Items = items
			};
		}

		public Task<int> SaveChangesAsync() => _db.SaveChangesAsync();

		public Task UpdateAsync(Inventory inventory)
		{
			_db.Inventories.Update(inventory);
			return Task.CompletedTask;
		}
		
		public async Task<int> DeleteAsync(Guid id)
		{
			return await _db.Inventories
				.Where(i => i.InventoryId == id)
				.ExecuteDeleteAsync();
		}

		public async Task DeleteByProductIdAsync(Guid productId)
		{
			// This is faster because it doesn't load the entity into memory
			await _db.Inventories
					 .Where(i => i.ProductId == productId)
					 .ExecuteDeleteAsync();
		}

	}
}