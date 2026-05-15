using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO;
using ShopSphere.Application.Interfaces;
using System.Security.Claims;

namespace ShopSphere.WebAPI.Controllers
{
	[ApiController]
	[Route("ShopSphere/[controller]")]
	public class CartController : ControllerBase
	{
		private readonly ICartService _cartService;

		public CartController(ICartService cartService)
		{
			_cartService = cartService;
		}
		
		[Authorize(Roles = "Customer,Seller")]
		[HttpPost("add")]
		public async Task<IActionResult> AddToCart([FromBody] AddToCartDto dto)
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
			await _cartService.AddToCartAsync(userId, dto);
			return Ok(new { Success = true, Message = "Added to cart" });
		}

		[HttpDelete("remove")]
		[Authorize(Roles = "Customer,Seller")]
		public async Task<IActionResult> RemoveFromCart(Guid productId)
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
			await _cartService.RemoveFromCartAsync(userId, productId);
			return Ok(new { Success = true, Message = "Removed from cart" });
		}

		[HttpGet]
		[Authorize(Roles = "Customer,Seller")]
		public async Task<IActionResult> GetCart()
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
			var cart = await _cartService.GetByUserIdAsync(userId);
			if (cart == null)
			{
				return Ok(new { message = "Cart is empty" });
			}

			return Ok(cart);
		}

		[HttpDelete("clear/{userId}")]
		[Authorize(Roles = "Customer,Seller")]
		public async Task<IActionResult> ClearCart(Guid userId)
		{

			await _cartService.ClearCartAsync(userId);
			return Ok(new { Success = true, Message = "Cart Cleared" });
		}
	}

}
