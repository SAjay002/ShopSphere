using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class PaymentReference
{
    public Guid PaymentRefId { get; set; }

    public Guid OrderId { get; set; }

    public decimal? Amount { get; set; }

    public string? Method { get; set; }

    public string? Status { get; set; }

    public virtual Order Order { get; set; } = null!;
}
