using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Product
{
    public Guid ProductId { get; set; }

    public Guid SellerId { get; set; }

    public Guid CategoryId { get; set; }

    public string? Name { get; set; }

    public string? Sku { get; set; }

    public decimal? Price { get; set; }

    public string? Status { get; set; }

    public string? ImageUrl { get; set; }

    public bool IsDeleted { get; set; }

    public virtual ICollection<CartItem> CartItems { get; set; } = new List<CartItem>();

    public virtual Category Category { get; set; } = null!;

    public virtual ICollection<Inventory> Inventories { get; set; } = new List<Inventory>();

    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    public virtual ICollection<ProductAttribute> ProductAttributes { get; set; } = new List<ProductAttribute>();

    public virtual Seller Seller { get; set; } = null!;
}
