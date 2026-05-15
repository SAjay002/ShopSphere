using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums;
namespace ShopSphere.Application.Interfaces.StoreInterfaces
{
	public interface IStoreRepository
	{
		Task<bool> SellerExistsAsync(Guid sellerId);
		Task<bool> SellerHasStoreAsync(Guid sellerId);
		Task<string?> GetSellerStatusAsync(Guid sellerId);
		Task<SellerStore?> GetByIdAsync(Guid storeId);
		Task<IReadOnlyList<SellerStore>> GetAllAsync();
		Task<IReadOnlyList<SellerStore>> GetActiveAsync();
		Task<PagedResult<SellerStore>> GetAllPagedAsync(int page, int size);
		Task<PagedResult<SellerStore>> GetActivePagedAsync(int page, int size);
		Task<SellerStore> AddAsync(SellerStore entity);
		Task<bool> CategoryExistsByNameAsync(string categoryName);
		Task UpdateAsync(SellerStore entity);
		Task AdminUpdateAsync(Guid storeId, StoreAdminUpdateDTO dto);
		Task<bool> HasUserOrderedProductAsync(Guid userId, Guid productId);
		Task<SellerStore?> GetStoreByProductIdAsync(Guid productId);
		Task UpdateStoreRatingByProductAsync(Guid productId, double newRating);
		Task<bool> UserExistsAsync(Guid userId);
		Task DeactivateAllBySellerIdAsync(Guid sellerId);
		Task ActivateAllBySellerIdAsync(Guid sellerId);
	}
}