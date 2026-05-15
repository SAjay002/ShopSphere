using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories
{
    public interface IProductRepository
    {
        Task<IEnumerable<Product>> GetAllProductsAsync();
        Task<IEnumerable<Product>> GetSellerRelatedProductsAsync(Guid sellerId);
        Task<IEnumerable<Product>> GetSellerProductsWithAttributesAsync(Guid sellerId);
        Task<Product?> GetProductByIdAsync(Guid id);
        Task<Product> AddProductAsync(Product product);
        Task UpdateProductAsync(Product product);
        Task DeleteProductAsync(Guid id);
        Task<IEnumerable<Product>> GetProductsByNameAsync(string name); 
        Task<IEnumerable<Product>> GetProductsByPriceRangeAsync(decimal min, decimal max);
		

	}
}
