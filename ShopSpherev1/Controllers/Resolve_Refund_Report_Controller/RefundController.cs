using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Application.Services.Resolve_Refund_Report_Service;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;

namespace ShopSphere.WebAPI.Controllers.ProjectController
{

	[ApiController]
	[Route("ShopSphere/refunds")]
	public class RefundController : ControllerBase
	{
		private readonly IRefundService _service;

		public RefundController(IRefundService service)
		{
			_service = service;
		}

		[Authorize(Roles = "MarketOps,Admin,Customer")]
		[HttpGet("{refundId}")]
		public async Task<IActionResult> Get(Guid refundId)
			=> Ok(await _service.GetAsync(refundId));

		//[Authorize(Roles = "MarketOps,Admin,Customer")]
		[HttpGet("/orders/{orderId}/refund")]
		public async Task<IActionResult> GetByOrder(Guid orderId)
			=> Ok(await _service.GetByOrderAsync(orderId));

		//[Authorize(Roles = "MarketOps")]   
		[HttpPut("{refundId}/process")]
		public async Task<IActionResult> Process(Guid refundId)
		{
			bool isupdate= await _service.ProcessAsync(refundId);
			if (isupdate)
			{
				return Ok(new
				{
					Success = true,
					Message = $"Refund {refundId} was successfully updated to Completed."
				});
			}
			return BadRequest(new
			{
				Success = false,
				Message = "Update failed. The refund might not exist or is already processed."
			});
		}

		// Add this inside RefundController.cs
		[HttpGet("customer/{customerId}")]
		public async Task<IActionResult> GetByCustomer(Guid customerId)
		{
			// You will need to implement this in your Service and Repository
			var result = await _service.GetByCustomerAsync(customerId);
			return Ok(result);
		}

		//[Authorize(Roles = "MarketOps")]
		[HttpPatch("{refundId}/fail")]
		public async Task<IActionResult> Fail(Guid refundId)
		{
			bool isupdate = await _service.FailAsync(refundId);
			if (isupdate)
			{
				return Ok(new
				{
					Success = true,
					Message = $"Refund {refundId} was successfully updated to Completed."
				});
			}
			return BadRequest(new
			{
				Success = false,
				Message = "Update failed. The refund might not exist or is already processed."
			});
		}

		[HttpGet("all")]
		public async Task<IActionResult> GetAllRefunds()
		{
			// Calling the GetAllAsync method we added to the RefundService
			var result = await _service.GetAllAsync();
			return Ok(result);
		}
	}
}
