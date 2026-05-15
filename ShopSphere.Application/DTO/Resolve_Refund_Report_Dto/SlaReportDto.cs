using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class SlaReportDto
	{
		public double AvgDeliveryDays { get; set; }

		public double OnTimeDeliveryRate { get; set; }

		public double DelayedDeliveryRate { get; set; }

	}

	public class SlaDetailRowDto
	{
		public string OrderId { get; set; }
		public string SellerName { get; set; }
		public DateTime OrderDate { get; set; }
		public DateTime? ExpectedDate { get; set; }
		public DateTime? ActualDate { get; set; }
		public double DelayDays { get; set; }
		public string Status { get; set; } // "On-Time" or "Delayed"
	}
}
