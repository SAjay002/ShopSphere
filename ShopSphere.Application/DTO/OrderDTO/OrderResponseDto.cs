using ShopSphere.Application.DTO.OrderDTO;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO
{
    public class OrderResponseDto
    {

        public DateTime? OrderDate { get; set; }

        public Guid OrderId { get; set; }
        public decimal? TotalAmount { get; set; }
        public string Status { get; set; }
        public List<OrderItemDto> Items { get; set; }
    }

    public class OrderDetailsResponseDto
    {
        public Guid OrderId { get; set; }
        public DateTime? OrderDate { get; set; }
        public decimal? TotalAmount { get; set; }
        public string Status { get; set; }
        public List<OrderItemsDto> Items { get; set; }
		public ShipmentDto? Shipment { get; set; }
	}
}
