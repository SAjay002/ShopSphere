using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class CancellationMetricsDto
	{

		public int TotalCancelledOrders { get; set; }
		public double CancellationRate { get; set; }
	}
}
