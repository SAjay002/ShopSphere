using System;
using System.Collections.Generic;

namespace ShopSphere.Domain.Entities;

public partial class Category
{
    public Guid CategoryId { get; set; }

    public string Name { get; set; } = null!;

    public Guid? ParentCategoryId { get; set; }

    public bool IsDeleted { get; set; }

    public virtual ICollection<Category> InverseParentCategory { get; set; } = new List<Category>();

    public virtual Category? ParentCategory { get; set; }

    public virtual ICollection<Product> Products { get; set; } = new List<Product>();
}
