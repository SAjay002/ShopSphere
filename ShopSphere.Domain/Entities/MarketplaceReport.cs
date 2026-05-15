using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class MarketplaceReport
{
    public Guid ReportId { get; set; }

    public string? Scope { get; set; }

    public string? Metrics { get; set; }

    public DateOnly? GeneratedDate { get; set; }
}
