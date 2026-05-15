using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Refund
{
    public Guid RefundId { get; set; }

    public Guid? ReturnId { get; set; }

    public decimal? Amount { get; set; }

    public DateOnly? ProcessedDate { get; set; }

    public RefundStatus? Status { get; set; }

    public virtual ReturnRequest Return { get; set; } = null!;
}
