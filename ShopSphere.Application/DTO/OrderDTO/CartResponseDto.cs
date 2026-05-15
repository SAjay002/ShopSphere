using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.OrderDTO
{
	public class CartResponseDto
	{
		public Guid Cartid {  get; set; }
		public List<CartItemDto> Items { get; set; } = new();
	}
}
