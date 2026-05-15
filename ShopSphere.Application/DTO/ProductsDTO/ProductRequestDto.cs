using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class ProductRequestDto
    {
        [Required(ErrorMessage = "Name is a required.")]
        [StringLength(200, MinimumLength = 2)]
        [RegularExpression(@"^[a-zA-Z0-9\s]+$", ErrorMessage = "Name can only contain alphabets, numbers and spaces.")]
        public string Name { get; set; } = null!;

        [Required(ErrorMessage = "Price is required field.")]
        [Range(0.01, double.MaxValue, ErrorMessage = "Price must be greater than zero.")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "CategoryId is a required field.")]
        public Guid? CategoryID { get; set; }

        [Required(ErrorMessage = "SellerId is a required field.")]
        public Guid SellerID { get; set; }

        [Required(ErrorMessage = "SKU is required field.")]
        [StringLength(100)]
        public string? Sku { get; set; }

        //[Required(ErrorMessage = "Status is a required field.")]
        //[RegularExpression("^(Active|Inactive)$", ErrorMessage = "Status must be 'Active' or 'Inactive'.")]
        public string? Status { get; set; }

        public string? ImageUrl { get; set; }
    }
}
