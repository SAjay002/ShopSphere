using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Shipment
{
    public Guid ShipmentId { get; set; }

    public Guid OrderId { get; set; }

    public string? Carrier { get; set; }

    public string? TrackingNumber { get; set; }

    public DateOnly? DispatchDate { get; set; }

    public DateOnly? DeliveryDate { get; set; }

    public OrderStatus? Status { get; set; }

    public virtual Order Order { get; set; } = null!;
}
