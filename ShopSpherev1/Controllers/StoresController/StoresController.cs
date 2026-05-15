using System.Diagnostics;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Application.Interfaces.StoreInterfaces;

namespace ShopSpherev1.Controllers.StoresController
{
	[ApiController]
	[Route("ShopSphere/[controller]")]
	public class StoresController : ControllerBase
	{
		private readonly IStoreService _service;
		private readonly ILogger<StoresController> _logger;
		public StoresController(IStoreService service, ILogger<StoresController> logger) 
		{
			_service = service;
			_logger = logger;
		}
		[HttpPost]
		[Authorize(Roles = "Customer")]
		public async Task<IActionResult> Create([FromBody] StoreCreateDTO dto)
		{
			var created = await _service.CreateAsync(dto);
			var response = ApiResponse<StoreReadDTO>.SuccessResponse(created, "Store created successfully",201);
			return CreatedAtAction(nameof(GetById), new { id = created.StoreID }, response);
		}

		[HttpGet("{id:guid}")]
		[Authorize(Roles = "Admin,MarketOps,Seller,Customer")]
		public async Task<IActionResult> GetById(Guid id)
		{
			var item = await _service.GetByIdAsync(id);
			if (item == null)
				throw new KeyNotFoundException($"StoreID {id} was not found.");

			var response = ApiResponse<StoreReadDTO>.SuccessResponse(item);
			return Ok(response);
		}

		[HttpGet("active")]
		[Authorize(Roles = "Admin, MarketOps, Customer")]
		public async Task<IActionResult> GetActivePaged([FromQuery] int page = 0, [FromQuery] int size = 20)
		{
			var result = await _service.GetActiveAsync(page, size);
			return Ok(ApiResponse<object>.SuccessResponse(result));
		}

		[HttpGet]
		[Authorize(Roles = "Admin,MarketOps, Seller")]
		public async Task<IActionResult> GetAllPaged([FromQuery] int page = 0, [FromQuery] int size = 20)
		{
			var result = await _service.GetAllAsync(page, size);
			return Ok(ApiResponse<object>.SuccessResponse(result));
		}

		[HttpPatch("{id:guid}")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> Update(Guid id, [FromBody] StoreUpdateDTO dto)
		{
			var result = await _service.UpdateAsync(id, dto);
			return Ok(ApiResponse<StoreReadDTO>.SuccessResponse(result, "Store updated successfully", 200));
		}

		[HttpPatch("{id:guid}/admin")]
		[Authorize(Roles = "Admin,MarketOps,Seller")]
		public async Task<IActionResult> AdminUpdate(Guid id, [FromBody] StoreAdminUpdateDTO dto)
		{
			var result = await _service.AdminUpdateAsync(id, dto);
			return Ok(ApiResponse<StoreReadDTO>.SuccessResponse(result, "Store admin update successful", 200));
		}
		[HttpPost("rate-by-product")]
		[Authorize(Roles = "Customer,Seller")]
		public async Task<IActionResult> RateByProduct([FromBody] ProductRatingDTO dto)
		{
			var result = await _service.RateStoreViaProductAsync(dto);
			return Ok(ApiResponse<StoreReadDTO>.SuccessResponse(result, "Rating applied successfully", 200));
		}

		[HttpGet("all-unpaginated")]
		[Authorize(Roles = "Admin,MarketOps, Seller")]
		public async Task<IActionResult> GetAllUnpaginated()
		{
			// This calls the version of GetAllAsync that returns IReadOnlyList
			var result = await _service.GetAllAsync();
			return Ok(ApiResponse<object>.SuccessResponse(result));
		}
	}
}