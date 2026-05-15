using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Inventory
{
    public Guid InventoryId { get; set; }

    public Guid ProductId { get; set; }

    public Guid SellerId { get; set; }

    public int? AvailableQuantity { get; set; }

    public int? ReorderThreshold { get; set; }

    public virtual Product Product { get; set; } = null!;

    public virtual Seller Seller { get; set; } = null!;
}
