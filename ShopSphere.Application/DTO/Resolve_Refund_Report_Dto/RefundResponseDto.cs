using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class RefundResponseDto
	{
		public Guid RefundId { get; set; }
		public string ProductName { get; set; } = string.Empty; // Add this
		public decimal? Amount { get; set; }
		public string Status { get; set; } = string.Empty;
		public DateOnly? ProcessedDate { get; set; }
		public string Reason { get; set; } = string.Empty; // Useful to show why it was refunded
	}


}
