using System.Diagnostics;
using Azure.Core;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.SellerDTO;
using ShopSphere.Application.Interfaces.SellerInterfaces;

namespace ShopSphere.Controllers
{
	[ApiController]
	[Route("ShopSphere/[controller]")]	
	public class SellersController : ControllerBase
	{
		private readonly ISellerService _service;
		private readonly ILogger<SellersController>_logger;
		public SellersController(ISellerService service,ILogger<SellersController> logger)
		{
			_service = service;
			_logger = logger;

		}

		[HttpPost]
		[Authorize(Roles = "Customer")]
		public async Task<IActionResult> Create([FromBody] SellerCreateDTO dto)
		{
			var created = await _service.CreateAsync(dto);
			var response = ApiResponse<SellerReadDTO>.SuccessResponse(created, "Seller created successfully",201);
			return CreatedAtAction(nameof(GetById), new { id = created.SellerID }, response);
		}

		[HttpGet("{id:guid}")]
		[Authorize(Roles = "Admin,MarketOps,Seller,Customer")]
		public async Task<IActionResult> GetById(Guid id)
		{
			var item = await _service.GetByIdAsync(id);
			if (item == null)
			{
				throw new KeyNotFoundException($"SellerID {id} was not found.");
			}

			var response = ApiResponse<SellerReadDTO>.SuccessResponse(item);
			return Ok(response);
		}

		[HttpGet("approved")]
		[Authorize(Roles = "Admin,MarketOps")]
		public async Task<IActionResult> GetApprovedPaged([FromQuery] int page = 0, [FromQuery] int size = 20)
		{
			var result = await _service.GetApprovedAsync(page, size);
			var response = ApiResponse<object>.SuccessResponse(result);
			return Ok(response);
		}

		[HttpGet]
		//[Authorize(Roles = "Admin,MarketOps")
		[AllowAnonymous]
		public async Task<IActionResult> GetAllPaged([FromQuery] int page = 0, [FromQuery] int size = 20)
		{
			var result = await _service.GetAllAsync(page, size);
			var response = ApiResponse<object>.SuccessResponse(result);
			return Ok(response);
		}
		[HttpGet("pending")]
		//[Authorize(Roles = "Admin,MarketOps")]
		public async Task<IActionResult> GetPending()
		{
			// Now returns the joined data containing { SellerId, StoreName, OwnerName }
			var result = await _service.GetPendingAsync();

			// ApiResponse is flexible enough to handle IEnumerable<object>
			var response = ApiResponse<IEnumerable<object>>.SuccessResponse(result);
			return Ok(response);
		}

		[HttpPatch("{id:guid}/self")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> UpdateSelf(Guid id, [FromBody] SellerSelfUpdateDTO dto)
		{
			// The 'id' comes from the URL, 'dto' comes from the body
			var result = await _service.UpdateStoreNameAsync(id, dto.StoreName);
			var response = ApiResponse<SellerReadDTO>.SuccessResponse(result, "Store name updated successfully", 200);
			return Ok(response);
		}

		[HttpPatch("{id:guid}/admin")]
		[Authorize(Roles = "Admin,MarketOps,Seller")]
		public async Task<IActionResult> AdminPatchUpdate(Guid id, [FromBody] SellerAdminUpdateDTO dto)
		{
			if (id == Guid.Empty) throw new ArgumentException("Invalid Seller ID.");
			var result = await _service.AdminUpdateAsync(id, dto.StoreName, dto.ComplianceStatus);
			var response = ApiResponse<SellerReadDTO>.SuccessResponse(result, "Seller updated successfully", 200);
			return Ok(response);
		}
	}
}