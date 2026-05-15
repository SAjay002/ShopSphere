using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class ProductAttributeRequestDto
    {
        [Required(ErrorMessage = "ProductId is required.")]
        public Guid ProductId { get; set; }

        [Required(ErrorMessage = "Attribute name is required.")]
        [StringLength(50, MinimumLength = 2, ErrorMessage = "Name must be between 2 and 50 characters.")]
        [RegularExpression(@"^[a-zA-Z0-9\s\-]+$", ErrorMessage = "Name contains invalid characters.")]
        public string? Name { get; set; }

        [Required(ErrorMessage = "Attribute value is required.")]
        [StringLength(500, ErrorMessage = "Value cannot exceed 500 characters.")]
        public string? Value { get; set; }
    }
}
