using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.InventoryDTO;

namespace ShopSphere.Application.Interfaces.InventoryInterfaces;

public interface IInventoryService
{
	Task<InventoryResponse> CreateAsync(InventoryCreateRequest request );
	Task<InventoryResponse> GetByIdAsync(Guid id );
	Task<IEnumerable<InventoryResponse>> GetAllBySellerAsync(Guid id);
	Task<InventoryResponse> GetByProductAndSellerAsync(Guid productId, Guid sellerId );
	Task<PagedResult<InventoryResponse>> ListAsync(int page, int size );
	Task<PagedResult<InventoryResponse>> ListLowStockAsync(int page, int size );
	Task<InventoryResponse> UpdateThresholdAsync(Guid id, ThresholdUpdateRequest request );
	Task<InventoryResponse> AdjustStockAsync(Guid id, StockAdjustmentRequest request );
	Task<InventoryResponse> DeleteAsync(Guid id);
	Task DeleteByProductIdAsync(Guid productId);
}
