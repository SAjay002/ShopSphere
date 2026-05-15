using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.ProductsDTO;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices
{
    public interface ICategoryService
    {
		Task<IEnumerable<CategoryResponseDto>> GetAllCategoryAsync();
		Task<CategoryResponseDto> GetCategoryByIdAsync(Guid id);
		Task<CategoryResponseDto> AddCategoryAsync(CategoryRequestDto categoryRequestDto);
		Task<CategoryResponseDto> UpdateCategoryAsync(Guid id, CategoryRequestDto categoryRequestDto);
		Task<bool> DeleteCategoryAsync(Guid deleteId);
		Task<IEnumerable<ProductResponseDto>> GetCategoryHierarchyPathAsync(Guid categoryId);
		Task<IEnumerable<ProductResponseDto>> GetProductsByCategoryAsync(Guid categoryId);
	}
}

