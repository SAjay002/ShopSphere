using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Infrastructure.Data;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;

namespace ShopSphere.Infrastructure.Repositories.ProductRepositories
{
    public class ProductAttributeRepository : IProductAttributeRepository
    {
        private readonly ShopSphereDbContext _context;

        public ProductAttributeRepository(ShopSphereDbContext context)
        {
            _context = context;
        }

        public async Task<ProductAttribute?> GetProductAttributeByIdAsync(Guid id)
        {
            return await _context.ProductAttributes.FindAsync(id);
        }

        public async Task<ProductAttribute> AddProductAttributeAsync(ProductAttribute productAttribute)
        {
            _context.ProductAttributes.Add(productAttribute);
            await _context.SaveChangesAsync();
            return productAttribute;
        }

        public async Task<IEnumerable<ProductAttribute>> GetAttributesByProductIdAsync(Guid productId)
        {
            return await _context.ProductAttributes
                .Where(pa => pa.ProductId == productId)
                .ToListAsync();
        }

        public async Task<ProductAttribute?> UpdateProductAttributeAsync(ProductAttribute productAttribute)
        {
            _context.ProductAttributes.Update(productAttribute);

            bool changesReflected = await _context.SaveChangesAsync() > 0;

            if (changesReflected)
            {
                return productAttribute;
            }

            return null;
        }

        public async Task<bool> DeleteProductAttribute(Guid id)
        {
            var productAttribute = await _context.ProductAttributes.FindAsync(id);

            if (productAttribute == null)
            {
                return false;
            }

            productAttribute.IsDeleted = true;
            _context.ProductAttributes.Update(productAttribute);
            return await _context.SaveChangesAsync() > 0;
        }
    }
}
