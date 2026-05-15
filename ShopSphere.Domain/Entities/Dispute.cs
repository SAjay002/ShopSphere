using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Dispute
{
    public Guid DisputeId { get; set; }

    public Guid OrderItemId { get; set; }

    public string? RaisedBy { get; set; }

    public string? Issue { get; set; }

    public DisputeStatus? Status { get; set; }

    public string? Response { get; set; }

    public string? ResolutionNote { get; set; }

    public ResolutionType ResolutionType { get; set; }

    public DateTime? ResolvedDate { get; set; }

	public Guid? ResolvedBy { get; set; }
	public string? ProofImagePath { get; set; }

    public virtual OrderItem OrderItem { get; set; } = null!;

    public virtual User? ResolvedByNavigation { get; set; }
}
