using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.ProductRepositories
{
	public class ProductRepository : IProductRepository
	{
		private readonly ShopSphereDbContext _context;

		public ProductRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task<IEnumerable<Product>> GetAllProductsAsync()
			=> await _context.Products.Include(p => p.ProductAttributes).ToListAsync();

		public async Task<IEnumerable<Product>> GetSellerRelatedProductsAsync(Guid sellerId)
			=> await _context.Products.Where(p => p.SellerId == sellerId && !p.IsDeleted).ToListAsync();

		public async Task<IEnumerable<Product>> GetSellerProductsWithAttributesAsync(Guid sellerId)
			=> await _context.Products
				.Include(p => p.ProductAttributes)
				.Where(p => p.SellerId == sellerId && !p.IsDeleted)
				.ToListAsync();

		public async Task<Product?> GetProductByIdAsync(Guid id)
			=> await _context.Products.Include(p => p.ProductAttributes)
				.FirstOrDefaultAsync(p => p.ProductId == id && !p.IsDeleted);

		public async Task<Product> AddProductAsync(Product product)
		{
			product.IsDeleted = false;
			_context.Products.Add(product);
			await _context.SaveChangesAsync();
			return product;
		}

		public async Task UpdateProductAsync(Product product)
		{
			_context.Products.Update(product);
			await _context.SaveChangesAsync();
		}

		//public async Task DeleteProductAsync(Guid id)
		//{
		//	var product = await _context.Products.FindAsync(id);
		//	if (product == null)
		//		throw new KeyNotFoundException("Product not found");

		//	product.IsDeleted = true;
		//	await _context.SaveChangesAsync();
		//}

		public async Task DeleteProductAsync(Guid id)
		{
			// 1. Use FirstOrDefaultAsync with Include instead of FindAsync 
			// so we can bring the associated attributes into memory.
			var product = await _context.Products
				.Include(p => p.ProductAttributes)
				.FirstOrDefaultAsync(p => p.ProductId == id);

			if (product == null)
				throw new KeyNotFoundException("Product not found");

			// 2. Soft delete the parent product
			product.IsDeleted = true;

			// 3. Loop through and soft delete all associated attributes
			if (product.ProductAttributes != null && product.ProductAttributes.Any())
			{
				foreach (var attribute in product.ProductAttributes)
				{
					attribute.IsDeleted = true;
				}
			}

			// 4. Commit everything in a single transaction
			await _context.SaveChangesAsync();
		}

		public async Task<IEnumerable<Product>> GetProductsByNameAsync(string name)
			=> await _context.Products
				.Include(p => p.ProductAttributes)
				.Where(p => p.Name.Contains(name) && !p.IsDeleted)
				.ToListAsync();

		public async Task<IEnumerable<Product>> GetProductsByPriceRangeAsync(decimal min, decimal max)
			=> await _context.Products
				.Include(p => p.ProductAttributes)
				.Where(p => p.Price >= min && p.Price <= max && !p.IsDeleted)
				.ToListAsync();
	}
}