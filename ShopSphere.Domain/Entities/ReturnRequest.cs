using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class ReturnRequest
{
    public Guid ReturnId { get; set; }

    public Guid OrderItemId { get; set; }

    public int Quantity { get; set; }

    public string? Reason { get; set; }

    public DateOnly? RequestedDate { get; set; }

    public ReturnStatus Status { get; set; }

	public string? ProofImagePath { get; set; }

	public virtual OrderItem OrderItem { get; set; } = null!;

	public virtual ICollection<Refund> Refunds { get; set; } = new List<Refund>();
}

