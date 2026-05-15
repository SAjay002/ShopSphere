using System.Diagnostics;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Serilog.Core;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Application.Interfaces.InventoryInterfaces;

namespace ShopSpherev1.Controllers.InventoryController;

[ApiController]
[Route("ShopSphere/[controller]")]
public class InventoryController : ControllerBase
{
	private readonly IInventoryService _service;
	private readonly ILogger<InventoryController> _logger;
	public InventoryController(IInventoryService service, ILogger<InventoryController> logger)
	{
		_service = service;
		_logger = logger;
	}

	[HttpPost]
	[Authorize(Roles = "Seller")]
	public async Task<IActionResult> Create([FromBody] InventoryCreateRequest request)
	{
		var dto = await _service.CreateAsync(request);
		var response = ApiResponse<InventoryResponse>.SuccessResponse(dto, "Inventory created successfully", 201);
		return CreatedAtAction(nameof(GetById), new { id = dto.InventoryId }, response);
	}

	[HttpGet("{id:guid}")]
	[Authorize(Roles = "Admin,MarketOps,Seller")]
	public async Task<IActionResult> GetById([FromRoute] Guid id)
	{
		var dto = await _service.GetByIdAsync(id);
		return Ok(ApiResponse<InventoryResponse>.SuccessResponse(dto));
	}
	[HttpGet("{id:guid}/GetBySeller")]
	[AllowAnonymous]
	public async Task<IActionResult> GetAllBySellerAsync([FromRoute] Guid id)
	{
		var dtos = await _service.GetAllBySellerAsync(id);
		return Ok(ApiResponse<IEnumerable<InventoryResponse>>.SuccessResponse(dtos));
	}

	[HttpGet("by-product-seller")]
	[Authorize(Roles = "Admin,MarketOps,Seller")]
	public async Task<IActionResult> GetByProductAndSeller([FromQuery] Guid productId, [FromQuery] Guid sellerId)
	{
		var dto = await _service.GetByProductAndSellerAsync(productId, sellerId);
		return Ok(ApiResponse<InventoryResponse>.SuccessResponse(dto));
	}

	[HttpGet]
	[Authorize(Roles = "Admin,MarketOps")]
	public async Task<IActionResult> List([FromQuery] int page = 0, [FromQuery] int size = 20)
	{
		var result = await _service.ListAsync(page, size);
		return Ok(ApiResponse<object>.SuccessResponse(result));
	}

	[HttpGet("low-stock")]
	[Authorize(Roles = "Admin,MarketOps")]
	public async Task<IActionResult> LowStock([FromQuery] int page = 0, [FromQuery] int size = 20)
	{
		var result = await _service.ListLowStockAsync(page, size);
		return Ok(ApiResponse<object>.SuccessResponse(result));
	}

	[HttpPatch("{id:guid}/threshold")]
	[Authorize(Roles = "Seller")]
	public async Task<IActionResult> UpdateThreshold([FromRoute] Guid id, [FromBody] ThresholdUpdateRequest request)
	{
		var dto = await _service.UpdateThresholdAsync(id, request);
		return Ok(ApiResponse<InventoryResponse>.SuccessResponse(dto, "Threshold updated successfully",200));
	}

	[HttpPost("{id:guid}/adjust")]
	[Authorize(Roles = "Seller,Logistics,MarketOps")]
	public async Task<IActionResult> Adjust([FromRoute] Guid id, [FromBody] StockAdjustmentRequest request)
	{
		var dto = await _service.AdjustStockAsync(id, request);
		return Ok(ApiResponse<InventoryResponse>.SuccessResponse(dto, "Stock levels adjusted successfully", 200));
	}
	[HttpDelete("{id:guid}")]
	[Authorize(Roles = "Admin,Seller")]
	public async Task<IActionResult> Delete(Guid id)
	{
		var deletedData = await _service.DeleteAsync(id);
		var response = ApiResponse<InventoryResponse>.SuccessResponse(deletedData,"Inventory record deleted successfully",200);
		return Ok(response);
	}
}