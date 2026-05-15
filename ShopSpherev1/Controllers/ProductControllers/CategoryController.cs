using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;

namespace ShopSphere.Controllers.ProductControllers
{
	[ApiController]
	[Route("ShopSphere/categories")]
	public class CategoryController : ControllerBase
	{
		private readonly ICategoryService _categoryService;

		public CategoryController(ICategoryService categoryService)
		{
			_categoryService = categoryService;
		}

		[HttpGet("GetAllCategory")]
		//[Authorize(Roles = "Customer,Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetAllCategories()
		{
			var data = await _categoryService.GetAllCategoryAsync();
			return Ok(ApiResponse<IEnumerable<CategoryResponseDto>>
				.SuccessResponse(data, "Categories fetched successfully", 200));
		}

		[HttpGet("GetCategoryById/{id:guid}")]
		//[Authorize(Roles = "Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetCategoryById(Guid id)
		{
			var data = await _categoryService.GetCategoryByIdAsync(id);
			return Ok(ApiResponse<CategoryResponseDto>
				.SuccessResponse(data, "Category fetched successfully", 200));
		}

		[HttpPost("AddCategory")]
		[Authorize(Roles = "Admin")]
		public async Task<IActionResult> AddCategory([FromBody] CategoryRequestDto dto)
		{
			var data = await _categoryService.AddCategoryAsync(dto);
			return Created(string.Empty,
				ApiResponse<CategoryResponseDto>
					.SuccessResponse(data, "Category created successfully", 201));
		}

		[HttpPut("UpdateCategory/{id:guid}")]
		[Authorize(Roles = "Admin")]
		public async Task<IActionResult> UpdateCategory(
			Guid id,
			[FromBody] CategoryRequestDto dto)
		{
			var data = await _categoryService.UpdateCategoryAsync(id, dto);
			return Ok(ApiResponse<CategoryResponseDto>
				.SuccessResponse(data, "Category updated successfully", 200));
		}

		[HttpDelete("DeleteCategory/{id}")]
		[Authorize(Roles = "Admin")]
		public async Task<IActionResult> DeleteCategory(Guid id)
		{
			var result = await _categoryService.DeleteCategoryAsync(id);

			return Ok(ApiResponse<bool>
				.SuccessResponse(result, "Category deleted successfully", 200));
		}

		[HttpGet("ProductsUnderCategory/{categoryId:guid}")]
		//[Authorize(Roles = "Customer,Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetProductsByCategory(Guid categoryId)
		{
			var data = await _categoryService.GetProductsByCategoryAsync(categoryId);
			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(data, "Products fetched successfully", 200));
		}

		[HttpGet("CategoryHierarchyProducts/{categoryId:guid}")]
		//[Authorize(Roles = "Customer,Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetCategoryHierarchyProducts(Guid categoryId)
		{
			var data = await _categoryService.GetCategoryHierarchyPathAsync(categoryId);
			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(data, "Category hierarchy products fetched successfully", 200));
		}
	}
}