using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enum;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class ReturnResponseDto
	{
		public Guid ReturnId { get; set; }
		public Guid? OrderItemId { get; set; }
		public string ProductName { get; set; }
		public int Quantity { get; set; }
		public string? Reason { get; set; }
		public string Status { get; set; } = default!;
		public DateOnly? RequestedDate { get; set; }

		public string? ProofImagePath { get; set; }
	}
	public class ReturnResponseOpsDto
	{
		public Guid ReturnId { get; set; }
		public Guid? OrderItemId { get; set; }

		// The human-readable Reference (e.g., ORD-A1B2)
		public string? OrderRef { get; set; }

		// Essential for Market Ops to know who they are dealing with
		public string? CustomerName { get; set; }

		public string ProductName { get; set; } = default!;
		public int Quantity { get; set; }
		public decimal Amount { get; set; } // Added to show the value being disputed

		public string? Reason { get; set; }
		public string Status { get; set; } = default!; // "Escalated", "Approved", etc.

		public DateOnly? RequestedDate { get; set; }
		public string? ProofImagePath { get; set; }
	}

}
