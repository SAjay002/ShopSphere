using AutoMapper;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Services.ProductServices
{
	public class CategoryService : ICategoryService
	{
		private readonly ICategoryRepository _repository;
		private readonly IMapper _mapper;

		public CategoryService(ICategoryRepository repository, IMapper mapper)
		{
			_repository = repository;
			_mapper = mapper;
		}

		public async Task<IEnumerable<CategoryResponseDto>> GetAllCategoryAsync()
		{
			var categories = await _repository.GetAllCategoryAsync();

			if (!categories.Any())
				throw new KeyNotFoundException("No categories found");

			return _mapper.Map<IEnumerable<CategoryResponseDto>>(categories);
		}

		public async Task<CategoryResponseDto> GetCategoryByIdAsync(Guid id)
		{
			var category = await _repository.GetCategoryByIdAsync(id);

			if (category == null || category.IsDeleted)
				throw new KeyNotFoundException("Category not found");

			return _mapper.Map<CategoryResponseDto>(category);
		}

		public async Task<IEnumerable<ProductResponseDto>> GetCategoryHierarchyPathAsync(Guid categoryId)
		{
			var category = await _repository.GetCategoryByIdAsync(categoryId);
			if (category == null)
				throw new KeyNotFoundException("Category does not exist");

			var ids = new List<Guid> { categoryId };
			await AccumulateSubCategoryIdsAsync(categoryId, ids);

			var products = await _repository.GetProductsByCategoriesAsync(ids);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		private async Task AccumulateSubCategoryIdsAsync(Guid parentId, List<Guid> ids)
		{
			var children = await _repository.GetChildrenByParentIdAsync(parentId);

			foreach (var child in children)
			{
				if (!ids.Contains(child.CategoryId))
				{
					ids.Add(child.CategoryId);
					await AccumulateSubCategoryIdsAsync(child.CategoryId, ids);
				}
			}
		}

		public async Task<IEnumerable<ProductResponseDto>> GetProductsByCategoryAsync(Guid categoryId)
		{
			var category = await _repository.GetCategoryByIdAsync(categoryId);
			if (category == null)
				throw new KeyNotFoundException("Category not found");

			var ids = new List<Guid> { categoryId };
			await AccumulateSubCategoryIdsAsync(categoryId, ids);

			var products = await _repository.GetProductsByCategoriesAsync(ids);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		public async Task<CategoryResponseDto> AddCategoryAsync(CategoryRequestDto dto)
		{
			var categories = await _repository.GetAllCategoryAsync();

			if (categories.Any(c => c.Name!.Equals(dto.Name, StringComparison.OrdinalIgnoreCase)))
				throw new InvalidOperationException("Duplicate category name");

			var entity = _mapper.Map<Category>(dto);
			var result = await _repository.AddCategoryAsync(entity);

			return _mapper.Map<CategoryResponseDto>(result);
		}

		public async Task<CategoryResponseDto> UpdateCategoryAsync(Guid id, CategoryRequestDto dto)
		{
			var category = await _repository.GetCategoryByIdAsync(id);
			if (category == null)
				throw new KeyNotFoundException("Category not found");


			var allCategories = await _repository.GetAllCategoryAsync();

			
			if (allCategories.Any(c => c.Name!.Equals(dto.Name, StringComparison.OrdinalIgnoreCase)
									   && c.CategoryId != id))
			{
				throw new InvalidOperationException("Category name already exists");
			}

			_mapper.Map(dto, category);
			await _repository.UpdateCategoryAsync(category);

			return _mapper.Map<CategoryResponseDto>(category);
		}

		public async Task<bool> DeleteCategoryAsync(Guid deleteId)
		{
			var categoryIds = new List<Guid> { deleteId };

			await AccumulateSubCategoryIdsAsync(deleteId, categoryIds);

			
			var hasProducts = await _repository.AnyProductsInCategoriesAsync(categoryIds);

			if (hasProducts)
			{
				throw new InvalidOperationException("Cannot delete category. Products still exist in this branch.");
			}

			
			var children = await _repository.GetChildrenByParentIdAsync(deleteId);
			if (children.Any())
			{
				throw new InvalidOperationException("Cannot delete: This category still has sub-categories. Delete them first.");
			}

			return await _repository.DeleteCategoryAsync(deleteId);
		}
	}
}