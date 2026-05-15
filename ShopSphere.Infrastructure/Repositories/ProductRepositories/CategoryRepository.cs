using ShopSphere.Infrastructure.Data;
using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;

namespace ShopSphere.Infrastructure.Repositories.ProductRepositories
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly ShopSphereDbContext _context;
        public CategoryRepository(ShopSphereDbContext context) 
        {
            _context = context;
        }

        public async Task<IEnumerable<Category>> GetAllCategoryAsync()
        {
            return await _context.Categories
                .Where(c => !c.IsDeleted)
                .ToListAsync();
        }

        public async Task<Category?> GetCategoryByIdAsync(Guid id)
        {
            return await _context.Categories.FindAsync(id);
        }

        public async Task<IEnumerable<Category>> GetChildrenByParentIdAsync(Guid parentId)
        {
            return await _context.Categories
                .Where(c => c.ParentCategoryId == parentId)
                .ToListAsync();
        }

		public async Task<IEnumerable<Product>> GetProductsByCategoriesAsync(IEnumerable<Guid> categoryIds)
		{
			return await _context.Products
				.Include(p => p.ProductAttributes) 
				.Where(p => categoryIds.Contains(p.CategoryId) && !p.IsDeleted) 
				.ToListAsync();
		}

		public async Task<Category> AddCategoryAsync(Category category)
        {
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
            return category;
        }

        public async Task<bool> UpdateCategoryAsync(Category category)
        {
            _context.Categories.Update(category);

            bool changesReflected = await _context.SaveChangesAsync() > 0;
            if (changesReflected)
            {
                return true;
            }
            return false; 
        }

		public async Task<bool> DeleteCategoryAsync(Guid deleteId)
		{
			var sourceCategory = await _context.Categories.FindAsync(deleteId);
			if (sourceCategory != null)
			{
				sourceCategory.IsDeleted = true;
				_context.Categories.Update(sourceCategory);
				return await _context.SaveChangesAsync() > 0;
			}
			return false;
		}

		public async Task<bool> AnyProductsInCategoriesAsync(List<Guid> categoryIds)
		{
			return await _context.Products.AnyAsync(p => categoryIds.Contains(p.CategoryId));
		}
	}
}
