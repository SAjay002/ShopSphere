using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Infrastructure.Repositories
{
	public class CartRepository:ICartRepository
	{
		private readonly ShopSphereDbContext _context;
		public CartRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task<Cart> GetCartByUserIdAsync(Guid userId)
		{
			return await _context.Carts
				.Include(c => c.CartItems)
				.FirstOrDefaultAsync(c => c.UserId == userId);
		}

		public async Task AddToCartAsync(Guid userId,AddToCartDto dto)
		{
			var cart = await _context.Carts
				.Include(c=>c.CartItems)
				.FirstOrDefaultAsync(c=>c.UserId==userId);

			if (cart == null)
			{
				cart = new Cart
				{
					CartId = Guid.NewGuid(),
					UserId = userId,
					CartItems=new List<CartItem>()

				};

				_context.Carts.Add(cart);
				await _context.SaveChangesAsync();
			}

			foreach (var item in dto.Items)
			{
				var existingItem = cart.CartItems
				.FirstOrDefault(i => i.ProductId == item.ProductId);
				if (existingItem != null)
				{
					existingItem.Quantity += item.Quantity;
				}
				else
				{
					cart.CartItems.Add(new CartItem
					{
						//CartItemId = Guid.NewGuid(),
						CartId= cart.CartId,
						ProductId = item.ProductId,
						Quantity = item.Quantity
					});
				}
			}
			
			await _context.SaveChangesAsync();
		}

		public async Task RemoveFromCartAsync(Guid userId, Guid productId)
		{
			var cart = await GetCartByUserIdAsync(userId);

			if (cart == null) return;

			var item = cart.CartItems
				.FirstOrDefault(i => i.ProductId == productId);

			if (item != null)
			{
				_context.CartItems.Remove(item);
				await _context.SaveChangesAsync();
			}
		}

		public async Task ClearCartAsync(Guid userId)
		{
			var cart = await GetCartByUserIdAsync(userId);

			if (cart == null) return;

			_context.CartItems.RemoveRange(cart.CartItems);
			await _context.SaveChangesAsync();
		}
	}

}

