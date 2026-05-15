using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.ProductsDTO
{
    public class MergeCategoryRequestDto
    {
        [Required(ErrorMessage = "The ID of the category to be deleted is required.")]
        public Guid CategoryToDeleteId { get; set; }

        [Required(ErrorMessage = "A target category ID must be provided to move products and sub-categories.")]
        public Guid TargetCategoryId { get; set; }
    }
}
