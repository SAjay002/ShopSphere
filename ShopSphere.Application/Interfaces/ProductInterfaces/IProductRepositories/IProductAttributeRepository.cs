using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;


namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories
{
    public interface IProductAttributeRepository
    {
        Task<ProductAttribute?> GetProductAttributeByIdAsync(Guid id);
        Task<ProductAttribute> AddProductAttributeAsync(ProductAttribute productAttribute);
        Task<ProductAttribute?> UpdateProductAttributeAsync(ProductAttribute productAttribute);
        Task<bool> DeleteProductAttribute(Guid id);
        Task<IEnumerable<ProductAttribute>> GetAttributesByProductIdAsync(Guid productId);
    }
}
