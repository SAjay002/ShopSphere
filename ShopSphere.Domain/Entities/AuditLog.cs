using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class AuditLog
{
    public Guid AuditId { get; set; }

    public Guid? UserId { get; set; }

    public string? Action { get; set; }

    public DateTime? Timestamp { get; set; }

    public virtual User? User { get; set; }
}
