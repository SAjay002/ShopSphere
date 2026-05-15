using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class SellerStore
{
    public Guid StoreId { get; set; }

    public Guid SellerId { get; set; }

    public string? CategoryFocus { get; set; }

    public decimal? Rating { get; set; }

    public string? Status { get; set; }

    public int ReviewCount { get; set; }

    public virtual Seller Seller { get; set; } = null!;
}
