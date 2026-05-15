using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.OrderDTO
{
	public class CartItemDto
	{
		public Guid ProductId {  get; set; }
		public int Quantity { get; set; }	
	}
}
