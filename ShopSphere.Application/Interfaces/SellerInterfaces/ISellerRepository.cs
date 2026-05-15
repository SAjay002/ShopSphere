using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Interfaces.SellerInterfaces
{
	public interface ISellerRepository
	{
		Task<Seller?> GetByIdAsync(Guid id );
		Task<Seller> GetSellerAsync( Guid id );
		Task<IReadOnlyList<Seller>> GetAllAsync();
		Task<PagedResult<Seller>> GetAllPagedAsync(int page, int size);
		Task<PagedResult<Seller>> GetApprovedPagedAsync(int page, int size);
		Task<IReadOnlyList<Seller>> GetApprovedAsync();
		Task<IEnumerable<object>> GetPendingWithUserNamesAsync();
		Task<bool> UserExistsAsync(Guid userId );
		Task<bool> UserHasSellerAsync(Guid userId);
		Task<bool> IsUserVerifiedAsync(Guid userId);
		Task<Seller> AddAsync(Seller seller );
		Task UpdateStoreNameAsync(Guid sellerId, string? storeName );
		Task UpdateUserRoleAsync(Guid userId, string newRole);
		Task UpdateAdminAsync(Guid sellerId, string? storeName, SellerComplianceStatus? complianceStatus );
		Task<int> SaveChangesAsync();
	}
}