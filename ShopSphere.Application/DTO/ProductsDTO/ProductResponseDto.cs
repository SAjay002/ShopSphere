using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using System.Text.Json.Serialization;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class ProductResponseDto
    {
        public Guid ProductID { get; set; }

        public string Name { get; set; } = null!;

        public decimal Price { get; set; }

        public Guid CategoryID { get; set; }

        public Guid SellerID { get; set; }

        public string Sku { get; set; } = null!;

        public string Status { get; set; } = null!;

        public string? ImageUrl { get; set; }

        public IEnumerable<ProductAttributeResponseDto>? ProductAttributes { get; set; } = new List<ProductAttributeResponseDto>();
    }
}
