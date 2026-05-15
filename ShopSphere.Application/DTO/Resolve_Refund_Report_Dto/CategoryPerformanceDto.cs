using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class CategoryPerformanceDto
	{
		public Guid CategoryId { get; set; }
		public string CategoryName { get; set; } = string.Empty;
		public decimal GMV { get; set; }
		public int OrderCount { get; set; }
	}
}
