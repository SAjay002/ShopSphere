using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class ProductAttribute
{
    public Guid AttributeId { get; set; }

    public Guid ProductId { get; set; }

    public string? Name { get; set; }

    public string? Value { get; set; }

    public bool IsDeleted { get; set; }

    public virtual Product Product { get; set; } = null!;
}
