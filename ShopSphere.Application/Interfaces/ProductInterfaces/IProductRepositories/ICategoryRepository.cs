using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories
{
    public interface ICategoryRepository
    {
        Task<IEnumerable<Category>> GetAllCategoryAsync();
        Task<Category?> GetCategoryByIdAsync(Guid id);
        Task<Category> AddCategoryAsync(Category category);
        Task<bool> UpdateCategoryAsync(Category category);
       // Task<bool> DeleteCategoryAsync(Guid deleteId, Guid targetId);
        Task<IEnumerable<Product>> GetProductsByCategoriesAsync(IEnumerable<Guid> categoryIds);
        Task<IEnumerable<Category>> GetChildrenByParentIdAsync(Guid parentId);
		Task<bool> DeleteCategoryAsync(Guid deleteId);
		Task<bool> AnyProductsInCategoriesAsync(List<Guid> categoryIds);
	}
}
