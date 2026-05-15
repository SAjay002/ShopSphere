using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.StoreDTO;

namespace ShopSphere.Application.Interfaces.StoreInterfaces
{
	public interface IStoreService
	{
		Task<StoreReadDTO> CreateAsync(StoreCreateDTO dto);
		Task<StoreReadDTO?> GetByIdAsync(Guid storeId);
		Task<IReadOnlyList<StoreReadDTO>> GetAllAsync();
		Task<IReadOnlyList<StoreReadDTO>> GetActiveAsync();
		Task<PagedResult<StoreReadDTO>> GetActiveAsync(int page, int size);
		Task<PagedResult<StoreReadDTO>> GetAllAsync(int page, int size);
		Task<StoreReadDTO> UpdateAsync(Guid id, StoreUpdateDTO dto);
		Task<StoreReadDTO> AdminUpdateAsync(Guid id, StoreAdminUpdateDTO dto);
		Task<StoreReadDTO> RateStoreViaProductAsync(ProductRatingDTO dto);
	}
}