using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class SellerPerformanceDto
	{

		public Guid SellerId { get; set; }
		public decimal GMV { get; set; }

		public string SellerName { get; set; }
		public int OrderCount { get; set; }
		public double CancellationRate { get; set; }
		public double ReturnRate { get; set; }
	}
}
