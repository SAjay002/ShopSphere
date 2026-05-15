using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Seller
{
    public Guid SellerId { get; set; }

    public Guid UserId { get; set; }

    public string? StoreName { get; set; }

    public string? ComplianceStatus { get; set; }

    public virtual ICollection<Inventory> Inventories { get; set; } = new List<Inventory>();

    public virtual ICollection<Product> Products { get; set; } = new List<Product>();

    public virtual ICollection<SellerStore> SellerStores { get; set; } = new List<SellerStore>();

    public virtual User User { get; set; } = null!;
}
