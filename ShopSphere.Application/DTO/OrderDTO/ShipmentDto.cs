using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.OrderDTO
{
	public class ShipmentDto
	{
		public string? Carrier { get; set; }
		public string? TrackingNumber { get; set; }
		public string? DispatchDate { get; set; }
		public string? DeliveryDate { get; set; }
	}
}
