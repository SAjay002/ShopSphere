using ShopSphere.Application.DTO;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;

namespace ShopSphere.Application.Services
{
	public class CartService : ICartService
	{
		private readonly ICartRepository _cartRepository;
		private readonly IProductRepository _productRepository;

		public CartService(ICartRepository cartRepository,
						   IProductRepository productRepository)
		{
			_cartRepository = cartRepository;
			_productRepository = productRepository;
		}

		public async Task AddToCartAsync(Guid userId, AddToCartDto dto)
		{
			//var product = await _productRepository.GetProductByIdAsync(dto.ProductId);
			if (dto.Items == null || !dto.Items.Any())
			{
				throw new Exception("Cart items cannot be empty");
			}
			foreach (var item in dto.Items)
			{
				var product = await _productRepository.GetProductByIdAsync(item.ProductId);
				if(product == null)
				{
					throw new Exception($"Product not found:{item.ProductId}");
				}
				
			}

			await _cartRepository.AddToCartAsync(userId, dto);
		}

		public async Task RemoveFromCartAsync(Guid userId, Guid productId)
		{
			await _cartRepository.RemoveFromCartAsync(userId, productId);
		}

		public async Task<CartResponseDto> GetByUserIdAsync(Guid userId)
		{
			var cart = await _cartRepository.GetCartByUserIdAsync(userId);
			if (cart == null)
				return null;

			return new CartResponseDto
			{
				Cartid = cart.CartId,
				Items = cart.CartItems.Select(ci => new CartItemDto
				{
					ProductId = ci.ProductId,
					Quantity = ci.Quantity,

				}).ToList()
			};
		}


		public async Task ClearCartAsync(Guid userId)
		{
			await _cartRepository.ClearCartAsync(userId);
		}
	}

}

