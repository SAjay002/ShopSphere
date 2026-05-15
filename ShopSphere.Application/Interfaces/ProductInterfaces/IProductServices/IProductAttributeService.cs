using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.ProductsDTO;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices
{
    public interface IProductAttributeService
    {
		Task<ProductAttributeResponseDto> GetProductAttributeByIdAsync(Guid id);
		Task<ProductAttributeResponseDto> AddProductAttributeAsync(ProductAttributeRequestDto dto);
		Task<ProductAttributeResponseDto> UpdateProductAttributeAsync(Guid id, ProductAttributeRequestDto dto);
		Task<bool> DeleteProductAttributeAsync(Guid id);
	}
}
