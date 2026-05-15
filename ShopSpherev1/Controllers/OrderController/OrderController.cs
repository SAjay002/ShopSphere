using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.OrderInterfaces;
using ShopSphere.Infrastructure.Repositories;
using System.Security.Claims;

namespace ShopSphere.WebAPI.Controllers
{
    [ApiController]
    [Route("ShopSphere/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        //api/order  
        //Create a new Order 
        [HttpPost]
       // [Authorize(Roles="Customer")]
        public async Task<IActionResult> PlaceOrder()
        {
			try
			{
               
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

                if (string.IsNullOrEmpty(userIdClaim))
                {
                    return Unauthorized("User ID not found in token.");
                }

                if (!Guid.TryParse(userIdClaim, out Guid userId))
                {
                    return BadRequest("Invalid User ID format in token.");
                }

               
                var order = await _orderService.PlaceOrderAsync(userId);

				
				return CreatedAtAction(nameof(GetOrderById), new { orderid = order.OrderId }, order);
			}
			catch (KeyNotFoundException ex)
			{
				// Triggered if Product or Inventory is missing
				return NotFound(ex.Message);
			}
			catch (InvalidOperationException ex)
			{
				// Triggered for business logic failures like "Insufficient Stock"
				return BadRequest(ex.Message);
			}
			catch (Exception ex)
			{
				// Generic error handling
				return StatusCode(500, $"An internal error occurred: {ex.Message}");
			}
		}


		//api/Order/{orderId}/payment
		//Updates the payment status in both order and payment tables
		//AUTHORIZATION IS DONE BY MarketOps TO UPDATE THE STATUS
		[Authorize(Roles = "MarketOps")]
		[HttpPut("{orderId}/payment")]
		public async Task<IActionResult> UpdatePaymentStatus(Guid orderId, [FromBody] UpdatePaymentDto dto)
		{
			// 1. Basic Validation
			if (dto == null || string.IsNullOrEmpty(dto.PaymentStatus))
			{
				return BadRequest(new { Message = "Invalid payment data provided." });
			}

			try
			{
				await _orderService.UpdatePaymentStatusAsync(orderId, dto.PaymentStatus);
				return Ok(new { Success = true, Message = "Status updated successfully." });
			}
			// 2. Resource Not Found
			catch (KeyNotFoundException ex)
			{
				return NotFound(new { Message = ex.Message });
			}
			// 4. Catch-all for unexpected disasters
			catch (Exception ex)
			{
				// Log the actual exception (ex) here using a logging framework
				return StatusCode(500, new { Message = "An internal error occurred. Please try again later." });
			}
		}



		[HttpGet("{orderId}")]  
        [Authorize(Roles = "Customer")]
		public async Task<IActionResult> GetOrderById(Guid orderId)
        {
            try  
            {
                var order = await _orderService.GetOrderByIdAsync(orderId);
                if (order == null)
                    return NotFound();
                return Ok(order);
            }
            catch (Exception ex)
            {
                return BadRequest(new { Message = ex.Message });
            }

        }
		[Authorize(Roles ="Customer,Seller")]
		[HttpGet("my-orders")]
		public async Task<IActionResult> GetMyOrders()
		{
			var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
			//var userIdClaim= "C4754840-4A0F-4940-BC21-A5474A552F3D";

			if (!Guid.TryParse(userIdClaim, out Guid userId))
				return Unauthorized();

			var orders = await _orderService.GetOrdersByUserIdAsync(userId);

			if (!orders.Any())
				return Ok(new { message = "No orders found." });

			return Ok(orders);
		}

		[HttpGet]
		public async Task<IActionResult> GetAllOrders()
		{
			var orders = await _orderService.GetAllOrdersAsync();

			if (orders == null || !orders.Any())
			{
				return Ok(new { message = "No orders found." });
			}

			return Ok(orders);
		}
		[Authorize(Roles = "Admin")]	
		[HttpGet("all-payments")]
		public async Task<IActionResult> GetAllPayments()
		{
			try
			{
				var payments = await _orderService.GetAllPaymentsAsync();

				if (payments == null || !payments.Any())
				{
					return NotFound("No payment records found.");
				}

				return Ok(payments);
			}
			catch (Exception ex)
			{
				return StatusCode(500, $"Internal server error: {ex.Message}");
			}
		}



	}
}
