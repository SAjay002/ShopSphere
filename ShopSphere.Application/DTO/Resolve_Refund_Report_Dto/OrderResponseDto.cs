using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class OrderResponseDto
	{
		public Guid OrderId { get; set; }
		public Guid CustomerId { get; set; }
		public decimal? TotalAmount { get; set; }
		public OrderStatus Status { get; set; }
	}
}
