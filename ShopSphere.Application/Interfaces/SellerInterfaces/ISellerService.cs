using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.SellerDTO;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Interfaces.SellerInterfaces
{
	public interface ISellerService
	{
		Task<SellerReadDTO> CreateAsync(SellerCreateDTO dto);
		Task<SellerReadDTO?> GetByIdAsync(Guid sellerId);
		Task<PagedResult<SellerReadDTO>> GetApprovedAsync(int page, int size);
		Task<PagedResult<SellerReadDTO>> GetAllAsync(int page, int size);
		Task<IEnumerable<object>> GetPendingAsync();
		Task<SellerReadDTO> UpdateStoreNameAsync(Guid sellerId, string? storeName);
		Task<SellerReadDTO> AdminUpdateAsync(Guid sellerId, string? storeName, SellerComplianceStatus? complianceStatus);
		
	}
}