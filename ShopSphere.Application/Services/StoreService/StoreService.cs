using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Application.Interfaces.StoreInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Services.StoreService
{
	public class StoreService : IStoreService
	{
		private readonly IStoreRepository _repo;
		private readonly IMapper _mapper;

		public StoreService(IStoreRepository repo, IMapper mapper)
		{
			_repo = repo;
			_mapper = mapper;
		}

		public async Task<StoreReadDTO> CreateAsync(StoreCreateDTO dto)
		{
			var sellerStatus = await _repo.GetSellerStatusAsync(dto.SellerID);
			// 1. Check if Seller exists
			if (!await _repo.SellerExistsAsync(dto.SellerID))
				throw new ArgumentException($"SellerID {dto.SellerID} does not exist.");
			if (sellerStatus == SellerComplianceStatus.Suspended.ToString())
			{
				throw new InvalidOperationException("Suspended sellers are not permitted to create new store profiles.");
			}

			
			// 2. One Seller -> One Store
			if (await _repo.SellerHasStoreAsync(dto.SellerID))
			{
				throw new InvalidOperationException($"Seller {dto.SellerID} already has an active store profile. Multi-store registration is not permitted.");
			}
			

			// 3. CHECK CATEGORY NAME (Using the method we just added to StoreRepo)
			if (string.IsNullOrWhiteSpace(dto.CategoryFocus))
				throw new ArgumentException("Category focus name is required.");

			bool categoryExists = await _repo.CategoryExistsByNameAsync(dto.CategoryFocus);
			if (!categoryExists)
			{
				throw new ArgumentException($"The category '{dto.CategoryFocus}' does not exist in our system.");
			}

			// 3. Map and Save
			var entity = _mapper.Map<SellerStore>(dto);
			// Set initial defaults
			entity.Rating = 0;
			entity.ReviewCount = 0;
			entity.Status = StoreStatus.Active.ToString();

			var created = await _repo.AddAsync(entity);
			return _mapper.Map<StoreReadDTO>(created);
		}

		public async Task<StoreReadDTO?> GetByIdAsync(Guid storeId)
		{
			var e = await _repo.GetByIdAsync(storeId);
			return e is null ? null : _mapper.Map<StoreReadDTO>(e);
		}
		public async Task<IReadOnlyList<StoreReadDTO>> GetAllAsync()
		{
			var list = await _repo.GetAllAsync();
            return _mapper.Map<IReadOnlyList<StoreReadDTO>>(list);
		}

		public async Task<IReadOnlyList<StoreReadDTO>> GetActiveAsync()
		{
			var activeStores = await _repo.GetActiveAsync();
			return _mapper.Map<IReadOnlyList<StoreReadDTO>>(activeStores);
		}
		public async Task<PagedResult<StoreReadDTO>> GetAllAsync(int page, int size)
		{
			var result = await _repo.GetAllPagedAsync(page, size);
			return MapToPagedDto(result);
		}
		public async Task<PagedResult<StoreReadDTO>> GetActiveAsync(int page, int size)
		{
			var result = await _repo.GetActivePagedAsync(page, size);
			return MapToPagedDto(result);
		}

		private PagedResult<StoreReadDTO> MapToPagedDto(PagedResult<SellerStore> result)
		{
			return new PagedResult<StoreReadDTO>
			{
				Page = result.Page,
				Size = result.Size,
				Total = result.Total,
				Items = _mapper.Map<IReadOnlyList<StoreReadDTO>>(result.Items)
			};
		}
		public async Task<StoreReadDTO> UpdateAsync(Guid id, StoreUpdateDTO dto)
		{
			var existingStore = await _repo.GetByIdAsync(id) ?? throw new KeyNotFoundException("Store not found.");

			// 1. Validate Category Existence if Focus is being changed
			if (!string.IsNullOrWhiteSpace(dto.CategoryFocus))
			{
				if (!await _repo.CategoryExistsByNameAsync(dto.CategoryFocus))
				{
					throw new ArgumentException($"The category '{dto.CategoryFocus}' does not exist.");
				}
			}

			// 2. Map DTO onto existing entity
			_mapper.Map(dto, existingStore);

			await _repo.UpdateAsync(existingStore);
			return _mapper.Map<StoreReadDTO>(existingStore);
		}

		public async Task<StoreReadDTO> AdminUpdateAsync(Guid id, StoreAdminUpdateDTO dto)
		{
			// The Repository implementation we wrote handles the validation internally, 
			// but doing it here provides consistent error handling in the Service layer.

			if (!string.IsNullOrWhiteSpace(dto.CategoryFocus))
			{
				if (!await _repo.CategoryExistsByNameAsync(dto.CategoryFocus))
				{
					throw new ArgumentException($"The category '{dto.CategoryFocus}' does not exist.");
				}
			}

			// Call the manual mapping repository method
			await _repo.AdminUpdateAsync(id, dto);
			var updatedEntity = await _repo.GetByIdAsync(id);
			return _mapper.Map<StoreReadDTO>(updatedEntity);
		}
		public async Task<StoreReadDTO> RateStoreViaProductAsync(ProductRatingDTO dto)
		{
			// 1. Validation: Rating must be 1-5
			if (dto.Rating < 1 || dto.Rating > 5)
				throw new ArgumentException("Rating must be between 1 and 5.");

			// 2. Identity Check: User must exist
			if (!await _repo.UserExistsAsync(dto.UserId))
				throw new UnauthorizedAccessException("User not found.");

			// 3. Purchase Check: User must have ordered the product
			if (!await _repo.HasUserOrderedProductAsync(dto.UserId, dto.ProductId))
			{
				throw new InvalidOperationException("You can only rate stores for products you have actually purchased.");
			}

			// 4. Execute Calculation and Update
			await _repo.UpdateStoreRatingByProductAsync(dto.ProductId, dto.Rating);
			var store = await _repo.GetStoreByProductIdAsync(dto.ProductId)
						?? throw new KeyNotFoundException("Store not found for this product.");
			return _mapper.Map<StoreReadDTO>(store);
		}
		
	}
}