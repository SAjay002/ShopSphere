using ShopSphere.Application.DTO.Common;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.InventoryInterfaces;

public interface IInventoryRepository
{
	Task<bool> ProductExistsAsync(Guid productId);
	Task<bool> SellerExistsAsync(Guid sellerId);
	Task<bool> IsProductOwnedBySellerAsync(Guid productId, Guid sellerId);
	Task<bool> ExistsAsync(Guid productId, Guid sellerId);
	Task<Inventory?> GetByProductIdAsync(Guid productId);
	Task AddAsync(Inventory entity);
	Task<Inventory?> GetByIdAsync(Guid id);
	Task<IEnumerable<Inventory>> GetAllBySellerAsync(Guid SellerId);
	Task<Inventory?> GetByProductAndSellerAsync(Guid productId, Guid sellerId);
	Task<PagedResult<Inventory>> ListAsync(int page, int size);
	Task<PagedResult<Inventory>> ListLowStockAsync(int page, int size);
	Task UpdateAsync(Inventory inventory);
	Task<int> SaveChangesAsync();
	Task<int> DeleteAsync(Guid id);
	Task<Inventory?> GetByProductAndSellerForUpdateAsync(Guid productId, Guid sellerId);
	Task DeleteByProductIdAsync(Guid productId);
}



