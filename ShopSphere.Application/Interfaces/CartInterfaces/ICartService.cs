using ShopSphere.Application.DTO;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces
{
	public interface ICartService
	{
		Task<CartResponseDto> GetByUserIdAsync(Guid userId);
		Task AddToCartAsync(Guid userId,AddToCartDto dto);
		Task RemoveFromCartAsync(Guid userId, Guid productId);
		Task ClearCartAsync(Guid userId);
	}
}
