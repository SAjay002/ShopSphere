using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Application.Services.Resolve_Refund_Report_Service;

namespace ShopSphere.WebAPI.Controllers.ProjectController
{
	
	[ApiController]
	[Route("ShopSphere/disputes")]
	public class DisputesController : ControllerBase
	{
		private readonly IDisputeService _service;

		public DisputesController(IDisputeService service)
		{
			_service = service;
		}

		[Authorize(Roles = "Seller,Customer")]
		[HttpPost]
		public async Task<IActionResult> Create([FromForm] CreateDisputeDto dto)
			=> Ok(await _service.CreateAsync(dto));

		[Authorize(Roles = "Seller,Customer,MarketOps,Admin")]
		[HttpGet("{disputeId}")]
		public async Task<IActionResult> Get(Guid disputeId)
			=> Ok(await _service.GetAsync(disputeId));
			 
		[HttpGet("/api/orders/{orderItemId}/disputes")]
		public async Task<IActionResult> GetByOrder(Guid orderItemId)
			=> Ok(await _service.GetByOrderAsync(orderItemId));

		[Authorize(Roles = "Seller,MarketOps")]
		[HttpPut("{disputeId}/respond")]
		public async Task<IActionResult> Respond(Guid disputeId, [FromBody] string response)
		{
			await _service.RespondAsync(disputeId, response);
			return Ok(new
			{
				Success = true,
				Message = $"Response to dispute {disputeId} was successfully recorded."
			});
		}

		[Authorize(Roles = "MarketOps,Admin")]
		[HttpPut("{disputeId}/resolve")]
		public async Task<IActionResult> Resolve(Guid disputeId, [FromBody] ResolveDisputeDto dto)
		{
			Console.WriteLine("resolution type "+dto.ResolutionType);
			Console.WriteLine();
			if (dto == null)
				return BadRequest("Request body is required.");

			if (string.IsNullOrWhiteSpace(dto.ResolutionType))
				return BadRequest("ResolutionType is required.");

			await _service.ResolveAsync(disputeId, dto.ResolutionNote, dto.ResolutionType, dto.ResolvedBy);
			return Ok(new { Success = true, Message = "Dispute resolved successfully." });
		}

		[Authorize(Roles = "MarketOps,Admin")]
		[HttpPut("{disputeId}/close")]
		public async Task<IActionResult> Close(Guid disputeId)
		{
			await _service.CloseAsync(disputeId);
			return Ok(new
			{
				Success = true,
				Message = $"Dispute {disputeId} was successfully closed."
			});
		}

		[HttpGet("customer/{customerId}")]
		public async Task<ActionResult<IEnumerable<DisputeViewDto>>> GetByCustomer(Guid customerId)
		{
			// We use ActionResult<IEnumerable<DisputeViewDto>> for better type safety
			var disputes = await _service.GetByCustomerAsync(customerId);

			// Even if empty, return an empty list [] so the frontend 
			// .map() function doesn't crash
			if (disputes == null) return Ok(new List<DisputeViewDto>());

			return Ok(disputes);
		}

		[HttpGet("all")]
		public async Task<IActionResult> GetAll()
		{
			// Calls the GetAllAsync method in DisputeService
			var result = await _service.GetAllAsync();
			return Ok(result);
		}

		[HttpGet("seller/{sellerId}")]
		public async Task<ActionResult<IEnumerable<DisputeViewDto>>> GetBySeller(Guid sellerId)
		{
			var disputes = await _service.GetBySellerAsync(sellerId);

			// Return empty list instead of null to prevent frontend crashes
			if (disputes == null) return Ok(new List<DisputeViewDto>());

			return Ok(disputes);
		}
	}
}
