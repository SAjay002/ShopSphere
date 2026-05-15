using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Renci.SshNet.Messages;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Application.Services.Resolve_Refund_Report_Service;

namespace ShopSphere.WebAPI.Controllers.ProjectController
{
	[ApiController]
	[Route("ShopSphere/orders")]
	public class OrdersCancellationController : ControllerBase
	{
		private readonly IOrderCancellationService _service;

		public OrdersCancellationController(IOrderCancellationService service)
		{
			_service = service;
		}

		[Authorize(Roles = "Customer,Seller")]
		[HttpPut("{orderId}/cancel")]
		public async Task<IActionResult> Cancel(Guid orderId)
		{
			// 1. Extract the UserId from the JWT Claims
			var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

			if (string.IsNullOrEmpty(userIdClaim))
				return Unauthorized("User ID not found in token.");

			var customerId = Guid.Parse(userIdClaim);

			// 2. Pass the verified ID to the service
			await _service.CancelAsync(orderId, customerId);

			return Ok(new
			{
				Success = true,
				Message = $"Order {orderId} cancellation request was successfully submitted."
			});
		}

		[Authorize(Roles = "Seller")]
		[HttpPut("{orderId}/seller-cancel")]
		public async Task<IActionResult> SellerCancel(Guid orderId)
		{
			await _service.SellerCancelAsync(orderId);
			return Ok(new
			{
				Success = true,
				Message = $"Order {orderId} cancellation request was successfully submitted by the seller."
			});
		}

		[Authorize(Roles = "MarketOps")]
		[HttpPut("{orderId}/ops-cancel")]
		public async Task<IActionResult> OpsCancel(Guid orderId)
		{
			await _service.OpsCancelAsync(orderId);
			return Ok(new {
				Success = true,
				Message = $"Order {orderId} cancellation request was successfully submitted by MarketOps."
			});
		}
	}
}