using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class ProductAttributeResponseDto
    {
        public Guid AttributeId { get; set; }
        public Guid ProductId { get; set; }
        public string Name { get; set; } = null!;
        public string Value { get; set; } = null!;
    }
}
