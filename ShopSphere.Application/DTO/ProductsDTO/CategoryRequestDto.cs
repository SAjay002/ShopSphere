using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class CategoryRequestDto
    {
        
        [StringLength(100, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 100 characters.")]
        [Required(ErrorMessage = "Category name is required.")]
        public string? Name { get; set; }
        public Guid? ParentCategoryId { get; set; }
    }
}
