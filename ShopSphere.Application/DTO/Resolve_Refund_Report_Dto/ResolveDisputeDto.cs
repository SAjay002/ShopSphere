using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class ResolveDisputeDto
	{

		public Guid DisputeId { get; set; }
		public string? ResolutionType { get; set; }
		public string? ResolutionNote { get; set; }
		public Guid ResolvedBy { get; set; }
	}
}
