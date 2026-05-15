using ShopSphere.Domain.Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Notification
{
    public Guid NotificationId { get; set; }

    public Guid UserId { get; set; }

    public string? Message { get; set; }

    public NotificationCategory? Category { get; set; }

    public NotificationStatus? Status { get; set; }

    public DateTime? CreatedDate { get; set; }

    public virtual User User { get; set; } = null!;
}
