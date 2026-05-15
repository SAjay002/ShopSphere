using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO
{
    public class OrderItemDto
    {
        public Guid ProductId { get; set; }
        public int? Quantity { get; set; }
	}

    public class OrderItemsDto{
		public Guid OrderItemID { get; set; }
		public Guid ProductId { get; set; }
		public string ProductName { get; set; } // Added
		public decimal UnitPrice { get; set; }   // Added
		public string? ImageUrl { get; set; }    // Added
		public int? Quantity { get; set; }
	}
}
