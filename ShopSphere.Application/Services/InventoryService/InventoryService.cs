using AutoMapper;
using Azure;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.Common;
using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Domain.Entities;
using System.Diagnostics;

namespace ShopSphere.Application.Services.InventoryService;

public class InventoryService(IInventoryRepository repo, IMapper mapper) : IInventoryService
{
	private readonly IInventoryRepository _repo = repo;
	private readonly IMapper _mapper = mapper;
	public async Task<InventoryResponse> CreateAsync(InventoryCreateRequest request )
	{
		// 1. Guard: Check Foreign Keys (Stops the 500 error)
		if (!await _repo.ProductExistsAsync(request.ProductId))
			throw new ArgumentException($"ProductID {request.ProductId} does not exist.");

		if (!await _repo.SellerExistsAsync(request.SellerId))
			throw new ArgumentException($"SellerID {request.SellerId} does not exist.");
		if (!await _repo.IsProductOwnedBySellerAsync(request.ProductId, request.SellerId))
		{
			throw new ArgumentException($"The seller {request.SellerId} does not have product {request.ProductId}.");
		}
		// 2. Guard: Ensure only one inventory per (ProductId, SellerId)
		if (await _repo.ExistsAsync(request.ProductId, request.SellerId))
			throw new InvalidOperationException($"Inventory already exists for this Product and Seller.");

		var entity = _mapper.Map<Inventory>(request);
		await _repo.AddAsync(entity);
		await _repo.SaveChangesAsync();

		return _mapper.Map<InventoryResponse>(entity);
	}
	public async Task<InventoryResponse> GetByIdAsync(Guid id )
	{
		var entity = await _repo.GetByIdAsync(id)
					 ?? throw new KeyNotFoundException($"Inventory not found: {id}");
		return _mapper.Map<InventoryResponse>(entity);
	}
	public async Task<IEnumerable<InventoryResponse>> GetAllBySellerAsync(Guid id)
	{
		var entities = await _repo.GetAllBySellerAsync(id);
		if (entities == null || !entities.Any())
		{
			return Enumerable.Empty<InventoryResponse>();
		}
		return _mapper.Map<IEnumerable<InventoryResponse>>(entities);
	}
	public async Task<InventoryResponse> GetByProductAndSellerAsync(Guid productId, Guid sellerId )
	{
		var entity = await _repo.GetByProductAndSellerAsync(productId, sellerId)
					 ?? throw new KeyNotFoundException($"Inventory not found for productId={productId}, sellerId={sellerId}");
		return _mapper.Map<InventoryResponse>(entity);
	}

	public async Task<PagedResult<InventoryResponse>> ListAsync(int page, int size )
	{
		var data = await _repo.ListAsync(page, size);
		return new PagedResult<InventoryResponse>
		{
			Page = page,
			Size = size,
			Total = data.Total,
			Items = data.Items.Select(e => _mapper.Map<InventoryResponse>(e)).ToList()
		};
	}

	public async Task<PagedResult<InventoryResponse>> ListLowStockAsync(int page, int size )
	{
		var data = await _repo.ListLowStockAsync(page, size);
		var items = data.Items.Select(e => _mapper.Map<InventoryResponse>(e)).ToList();

		// If you want to force LowStock=true for this endpoint regardless of threshold rule:
		foreach (var r in items) r.LowStock = true;

		return new PagedResult<InventoryResponse>
		{
			Page = page,
			Size = size,
			Total = data.Total,
			Items = items
		};
	}

	public async Task<InventoryResponse> UpdateThresholdAsync(Guid id, ThresholdUpdateRequest request )
	{
		var entity = await _repo.GetByIdAsync(id) ?? throw new KeyNotFoundException("Inventory not found.");
		entity.ReorderThreshold = request.ReorderThreshold;

		await _repo.UpdateAsync(entity);
		await _repo.SaveChangesAsync();

		return _mapper.Map<InventoryResponse>(entity);
	}
	public async Task<InventoryResponse> AdjustStockAsync(Guid id, StockAdjustmentRequest request )
	{
		var entity = await _repo.GetByIdAsync(id)
					 ?? throw new KeyNotFoundException($"Inventory not found: {id}");

		var current = entity.AvailableQuantity ?? 0;
		var newQty = current + request.DeltaQuantity;
		if (newQty < 0)
			throw new InvalidOperationException($"Insufficient stock. Current={current}, delta={request.DeltaQuantity}");

		entity.AvailableQuantity = newQty;
		await _repo.UpdateAsync(entity);
		await _repo.SaveChangesAsync();
		return _mapper.Map<InventoryResponse>(entity);
	}
	public async Task<InventoryResponse> DeleteAsync(Guid id)
	{
		var entity = await _repo.GetByIdAsync(id) ?? throw new KeyNotFoundException("Inventory not found.");
		var response = _mapper.Map<InventoryResponse>(entity);
		await _repo.DeleteAsync(id);
		await _repo.SaveChangesAsync();
		return response;
	}

	public async Task DeleteByProductIdAsync(Guid productId)
	{
		await _repo.DeleteByProductIdAsync(productId);
		await _repo.SaveChangesAsync();
	}

}