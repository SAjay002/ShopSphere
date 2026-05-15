using ShopSphere.Application.DTO.OrderDTO;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO
{
	public class AddToCartDto
	{
		public List<CartItemDto> Items { get; set; }
	}
}
