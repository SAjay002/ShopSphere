using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Application.Interfaces;
using System.Security.Claims;
namespace ShopSphere.WebAPI.Controllers
{
	[ApiController]
	[Route("ShopSphere/[controller]")]
	public class ShipmentController : ControllerBase
	{
		private readonly IShipmentService _shipmentService;
		public ShipmentController(IShipmentService shipmentService)
		{
			_shipmentService = shipmentService;
		}

		//AUTHORIZATION IS DONE BY OPERATIONS(LOGISTICS) TO CREATE SHIPMENT
		[HttpPost ("{orderId}")]
		[Authorize(Roles = "Logistics")]
		public async Task<IActionResult> CreateShipment(Guid orderId)
		{
			try
			{
				var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

				if (string.IsNullOrEmpty(userIdClaim))
					return Unauthorized("User ID not found in token.");

				var userId = Guid.Parse(userIdClaim);

				await _shipmentService.CreateShipmentAsync(orderId,userId);
				return Ok(new {Success=true, Message = "Shipment Created Successfully" });
			}
			catch (Exception ex)
			{
				return BadRequest(new { Message = ex.Message });
			}
		}
		//AUTHORIZATION IS DONE BY ADMIN/OPERATIONS(LOGISTICS) TO UPDATE SHIPMENT STATUS
		[HttpPut("{orderId}/status")]
		[Authorize(Roles = "Logistics")]
		public async Task<IActionResult> UpdateShipmentStatus(Guid orderId, [FromBody] StatusUpdateDto dto)
		{
			try
			{
				await _shipmentService.UpdateShipmentStatusAsync(orderId, dto);
				return Ok(new {Success=true,Message= "Shipment Status Updated Successfully" });
			}
			catch (Exception ex)
			{
				return BadRequest(new { Message = ex.Message });
			}
		}
	}
}
