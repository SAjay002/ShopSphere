using ShopSphere.Application.Common;
using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.DTO.ProductsDTO;

namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices
{
    public interface IProductService
    {
        Task<IEnumerable<ProductResponseDto>> GetAllProductsAsync();
        Task<IEnumerable<ProductResponseDto>> GetAllProductsOfSingleSellerAsync(Guid id);
        Task<IEnumerable<ProductResponseDto>> GetSellerProductsWithAttributesAsync(Guid sellerId);
        Task<ProductResponseDto> GetProductById(Guid id);
        Task<ProductResponseDto> AddProductAsync(ProductRequestDto productDto);
        Task<ProductResponseDto> UpdateProductAsync(Guid id, ProductRequestDto productDto);
        Task<bool> DeleteProductAsync(Guid id);
        Task<ProductResponseDto> UpdateProductPriceAsync(Guid id, UpdatePriceDto priceDto);
        Task<IEnumerable<ProductResponseDto>> SearchByNameAsync(string name);
        Task<IEnumerable<ProductResponseDto>> FilterByPriceAsync(decimal min, decimal max);

	}
}
