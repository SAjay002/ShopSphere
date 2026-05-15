using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;

namespace ShopSphere.WebAPI.Controllers.ProjectController
{
	[Route("ShopSphere/[controller]")]
	[ApiController]
	public class ReturnRequestsController : ControllerBase
	{
		private readonly IReturnRequestService _service;

		public ReturnRequestsController(IReturnRequestService service)
		{
			_service = service;
		}


		[Authorize(Roles = "Customer,Seller")]
		[HttpPost("returns")]
		public async Task<IActionResult> Create([FromForm] CreateReturnRequestDto dto)
		{
			var result = await _service.CreateAsync(dto);
			return Ok(result);
		}

		[Authorize(Roles = "Seller,Customer,Admin,MarketOps")]
		[HttpGet("returns/{returnId}")]
		public async Task<IActionResult> Get(Guid returnId)
		{
			var result = await _service.GetAsync(returnId);
			return Ok(result);
		}

		[Authorize(Roles = "Customer,Admin,MarketOps,Seller")]
		[HttpGet("customers/{customerId}/returns")]
		public async Task<IActionResult> GetByCustomer(Guid customerId)
		{
			var result = await _service.GetByCustomerAsync(customerId);
			return Ok(result);
		}

		[Authorize(Roles = "Seller")]
		[HttpPut("returns/{returnId}/approve")]
		public async Task<IActionResult> Approve(Guid returnId)
		{
			await _service.ApproveAsync(returnId);
			return NoContent();
		}


		[Authorize(Roles = "Seller")]
		[HttpPut("returns/{returnId}/reject")]
		public async Task<IActionResult> Reject(Guid returnId)
		{
			await _service.RejectAsync(returnId);
			return NoContent();
		}

		[Authorize(Roles = "Seller")]
		[HttpPut("returns/{returnId}/escalate")]
		public async Task<IActionResult> Escalate(Guid returnId)
		{
			await _service.EscalateAsync(returnId);
			return NoContent();
		}

		[Authorize(Roles = "MarketOps")]
		[HttpPut("returns/{returnId}/force-approve")]
		public async Task<IActionResult> ForceApprove(Guid returnId)
		{
			await _service.ForceApproveAsync(returnId);
			return NoContent();
		}

		[Authorize(Roles = "MarketOps")]
		[HttpPut("returns/{returnId}/force-reject")]
		public async Task<IActionResult> ForceReject(Guid returnId)
		{
			await _service.ForceRejectAsync(returnId);
			return NoContent();
		}


		[Authorize(Roles = "Logistics")]
		[HttpPost("returns/{returnId}/schedule-pickup")]
		public async Task<IActionResult> SchedulePickup(Guid returnId)
		{
			await _service.SchedulePickupAsync(returnId);
			return NoContent();
		}

		[Authorize(Roles = "Logistics")]
		[HttpPut("returns/{returnId}/mark-received")]
		public async Task<IActionResult> MarkReceived(Guid returnId)
		{
			var result = await _service.MarkReceivedAsync(returnId);

			// Return 200 OK with a clear message and the updated data
			return Ok(new
			{
				Message = "Item marked as received. Inventory updated and refund initiated successfully.",
				Data = result
			});
		}

		[HttpGet("all")]
		public async Task<ActionResult<List<ReturnResponseOpsDto>>> GetAll()
		{
			// This calls the GetAllAsync method in your ReturnRequestService 
			// which performs the mapping to ReturnResponseDto
			var result = await _service.GetAllAsync();
			return Ok(result);
		}


		[HttpGet("seller/{userId}")]
		public async Task<ActionResult<List<ReturnResponseOpsDto>>> GetBySellerUser(string userId)
		{
			var result = await _service.GetReturnsByUserIdAsync(userId);
			return Ok(result);
		}
	}
}
