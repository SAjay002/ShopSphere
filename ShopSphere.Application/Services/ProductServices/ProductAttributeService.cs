using AutoMapper;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Services.ProductServices
{
	public class ProductAttributeService : IProductAttributeService
	{
		private readonly IProductAttributeRepository _attributeRepo;
		private readonly IProductRepository _productRepo;
		private readonly IMapper _mapper;

		public ProductAttributeService(
			IProductAttributeRepository attributeRepo,
			IProductRepository productRepo,
			IMapper mapper)
		{
			_attributeRepo = attributeRepo;
			_productRepo = productRepo;
			_mapper = mapper;
		}

		public async Task<ProductAttributeResponseDto> GetProductAttributeByIdAsync(Guid id)
		{
			var entity = await _attributeRepo.GetProductAttributeByIdAsync(id)
				?? throw new KeyNotFoundException("Status 404 - Product attribute not found.");

			return _mapper.Map<ProductAttributeResponseDto>(entity);
		}

		public async Task<ProductAttributeResponseDto> AddProductAttributeAsync(ProductAttributeRequestDto dto)
		{
			if (dto.ProductId == Guid.Empty)
				throw new ArgumentException("Status 400 - ProductId is required.");

			var product = await _productRepo.GetProductByIdAsync(dto.ProductId)
				?? throw new KeyNotFoundException("Status 404 - Product not found.");

			var existingAttrs = await _attributeRepo.GetAttributesByProductIdAsync(dto.ProductId);

			if (existingAttrs.Any(a =>
				string.Equals(a.Name?.Trim(), dto.Name?.Trim(), StringComparison.OrdinalIgnoreCase)))
			{
				throw new InvalidOperationException(
					"Status 409 - Attribute with the same name already exists for this product.");
			}

			var entity = _mapper.Map<ProductAttribute>(dto);
			var saved = await _attributeRepo.AddProductAttributeAsync(entity);

			return _mapper.Map<ProductAttributeResponseDto>(saved);
		}

		public async Task<ProductAttributeResponseDto> UpdateProductAttributeAsync(Guid id, ProductAttributeRequestDto dto)
		{
			var existing = await _attributeRepo.GetProductAttributeByIdAsync(id)
				?? throw new KeyNotFoundException("Status 404 - Attribute not found.");

			var attributes = await _attributeRepo.GetAttributesByProductIdAsync(existing.ProductId);

			if (attributes.Any(a =>
				a.AttributeId != id &&
				string.Equals(a.Name?.Trim(), dto.Name?.Trim(), StringComparison.OrdinalIgnoreCase)))
			{
				throw new InvalidOperationException(
					"Status 409 - Another attribute with the same name already exists.");
			}

			_mapper.Map(dto, existing);

			var updated = await _attributeRepo.UpdateProductAttributeAsync(existing)
				?? throw new InvalidOperationException("Status 500 - Failed to update attribute.");

			return _mapper.Map<ProductAttributeResponseDto>(updated);
		}

		public async Task<bool> DeleteProductAttributeAsync(Guid id)
		{
			var success = await _attributeRepo.DeleteProductAttribute(id);

			if (!success)
				throw new KeyNotFoundException("Status 404 - Attribute not found.");

			return true;
		}
	}
}