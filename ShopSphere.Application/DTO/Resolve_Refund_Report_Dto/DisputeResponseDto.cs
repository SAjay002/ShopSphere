using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class DisputeResponseDto
	{
		public Guid DisputeId { get; set; }
		public Guid? OrderItemId { get; set; }
		public string? Issue { get; set; }
		public string? Response { get; set; }
		public string? ResolutionNote { get; set; }
		public ResolutionType ResolutionType { get; set; }
		public string? Status { get; set; }
		public DateTime? ResolvedDate { get; set; }
		public string? ProofImagePath { get; set; }
	}

	public class DisputeViewDto
	{
		public int? Quantity { get; set; }
		public Guid DisputeId { get; set; }
		public Guid OrderItemId { get; set; }
		public string RaisedBy { get; set; } = string.Empty;
		public string CustomerName { get; set; } = string.Empty;
		public string Issue { get; set; } = string.Empty;
		public string Status { get; set; } = string.Empty;
		public string Response { get; set; }

		public string? ResolutionNote { get; set; }
		public string? ResolutionType { get; set; }
		public string? ProofImagePath { get; set; }
		public string ProductName { get; set; } = string.Empty;
		public DateTime OrderDate { get; set; }
		// If resolved, shows name; otherwise, it won't be displayed
		public string? ResolvedByInfo { get; set; }
	}
}
