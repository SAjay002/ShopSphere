using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Order
{
    public Guid OrderId { get; set; }

    public Guid CustomerId { get; set; }

    public DateTime? OrderDate { get; set; }

    public decimal? TotalAmount { get; set; }

    public OrderStatus? Status { get; set; }

    public virtual User Customer { get; set; } = null!;

    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public virtual ICollection<PaymentReference> PaymentReferences { get; set; } = new List<PaymentReference>();

    public virtual ICollection<Shipment> Shipments { get; set; } = new List<Shipment>();
}
