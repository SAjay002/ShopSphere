using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using AutoMapper;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.SellerDTO;
using ShopSphere.Application.Interfaces.SellerInterfaces;
using ShopSphere.Application.Interfaces.StoreInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Services.SellerService
{
	public class SellerService(ISellerRepository repo, IStoreRepository stores, IMapper mapper) : ISellerService
	{
		private readonly ISellerRepository _repo = repo;
		private readonly IStoreRepository _stores = stores;
		private readonly IMapper _mapper = mapper;
		public async Task<SellerReadDTO> CreateAsync(SellerCreateDTO dto)
		{

			// 1) FK guard: user must exist
			if (!await _repo.UserExistsAsync(dto.UserID))
				throw new ArgumentException($"UserID {dto.UserID} does not exist.");
			//2)VERIFICATION guard: user must be verified
			// This uses the check we just added to the repository
			if (!await _repo.IsUserVerifiedAsync(dto.UserID))
			{
				throw new InvalidOperationException("Account not verified. Please verify your email before applying for a seller account.");
			}
			// 3) ONE-TO-ONE guard: user cannot already have a seller
			// One user -> one seller
			if (await _repo.UserHasSellerAsync(dto.UserID))
				throw new InvalidOperationException($"User {dto.UserID} already has a Seller.");
			
			var entity = _mapper.Map<Seller>(dto);
			entity.ComplianceStatus = SellerComplianceStatus.Pending.ToString();

			entity = await _repo.AddAsync(entity);
			return _mapper.Map<SellerReadDTO>(entity);
		}


		public async Task<SellerReadDTO?> GetByIdAsync(Guid sellerId)
		{
			var e = await _repo.GetByIdAsync(sellerId);
			return e is null ? null : _mapper.Map<SellerReadDTO>(e);
		}

		

		public async Task<PagedResult<SellerReadDTO>> GetAllAsync(int page, int size)
		{
			var result = await _repo.GetAllPagedAsync(page, size);
			return MapToPagedDto(result);
		}

		public async Task<PagedResult<SellerReadDTO>> GetApprovedAsync(int page, int size)
		{
			var result = await _repo.GetApprovedPagedAsync(page, size);
			return MapToPagedDto(result);
		}
		// Update the signature in ISellerService as well!
		public async Task<IEnumerable<object>> GetPendingAsync()
		{
			return await _repo.GetPendingWithUserNamesAsync();
		}
		private PagedResult<SellerReadDTO> MapToPagedDto(PagedResult<Seller> result)
		{
			return new PagedResult<SellerReadDTO>
			{
				Page = result.Page,
				Size = result.Size,
				Total = result.Total,
				Items = _mapper.Map<List<SellerReadDTO>>(result.Items)
			};
		}
		public async Task<SellerReadDTO> UpdateStoreNameAsync(Guid sellerId, string? storeName)
		{
			// Perform update
			await _repo.UpdateStoreNameAsync(sellerId, storeName);

			// Fetch and return fresh data (Standard: ensures calculated/db-side fields are included)
			var updated = await _repo.GetByIdAsync(sellerId)
				?? throw new KeyNotFoundException("Seller not found after update.");

			return _mapper.Map<SellerReadDTO>(updated);
		}
		public async Task<SellerReadDTO> AdminUpdateAsync(Guid sellerId, string? storeName, SellerComplianceStatus? complianceStatus)
		{
			// 1. Fetch the seller to get the associated UserId
			var seller = await _repo.GetByIdAsync(sellerId);
			if (seller == null) throw new KeyNotFoundException("Seller not found.");
			// 2. Perform the partial update
			await _repo.UpdateAdminAsync(sellerId, storeName, complianceStatus);

			// 3. Business Rule: Upgrade Store
			if (complianceStatus == SellerComplianceStatus.Approved)
			{
				await _repo.UpdateUserRoleAsync(seller.UserId, "Seller");
				await _stores.ActivateAllBySellerIdAsync(sellerId);
			}
			else if (complianceStatus == SellerComplianceStatus.Suspended ||
					 complianceStatus == SellerComplianceStatus.Pending)
			{
				await _stores.DeactivateAllBySellerIdAsync(sellerId);
			}
			var updatedSeller = await _repo.GetByIdAsync(sellerId);
			return _mapper.Map<SellerReadDTO>(updatedSeller!);
		}
		
		
	}
}