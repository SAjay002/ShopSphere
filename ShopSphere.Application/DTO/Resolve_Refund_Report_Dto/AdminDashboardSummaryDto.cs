using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Resolve_Refund_Report_Dto
{
	public class AdminDashboardSummaryDto
	{
		public decimal TotalGMV { get; set; }
		public int TotalOrders { get; set; }
		public double ReturnRate { get; set; }
		public double CancellationRate { get; set; }
	}
}
