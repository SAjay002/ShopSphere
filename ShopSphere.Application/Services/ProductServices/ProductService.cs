using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Services.ProductServices
{
	public class ProductService : IProductService
	{
		private readonly IProductRepository _repository;
		private readonly IMapper _mapper;
		private readonly ILogger<ProductService> _logger;
		private readonly IInventoryService _inventoryService;
		public ProductService(IProductRepository repository, IMapper mapper, ILogger<ProductService> logger, IInventoryService inventoryService)
		{
			_repository = repository;
			_mapper = mapper;
			_logger = logger;
			_inventoryService = inventoryService;
		}

		public async Task<IEnumerable<ProductResponseDto>> GetAllProductsAsync()
		{
			var products = await _repository.GetAllProductsAsync();
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		public async Task<IEnumerable<ProductResponseDto>> GetAllProductsOfSingleSellerAsync(Guid sellerId)
		{
			if (sellerId == Guid.Empty)
				throw new ArgumentException("SellerId is required");

			var products = await _repository.GetSellerRelatedProductsAsync(sellerId);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		public async Task<IEnumerable<ProductResponseDto>> GetSellerProductsWithAttributesAsync(Guid sellerId)
		{
			var products = await _repository.GetSellerProductsWithAttributesAsync(sellerId);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		public async Task<ProductResponseDto> GetProductById(Guid id)
		{
			var product = await _repository.GetProductByIdAsync(id);

			if (product == null)
				throw new KeyNotFoundException("Product not found");

			return _mapper.Map<ProductResponseDto>(product);
		}

		public async Task<ProductResponseDto> AddProductAsync(ProductRequestDto dto)
		{
			if (dto.SellerID == Guid.Empty)
				throw new ArgumentException("SellerID is required");

			var sellerProducts = await _repository.GetSellerRelatedProductsAsync(dto.SellerID);

			if (sellerProducts.Any(p =>
				!p.IsDeleted &&
				string.Equals(p.Name, dto.Name, StringComparison.OrdinalIgnoreCase)))
			{
				throw new InvalidOperationException("Duplicate product name for seller");
			}

			var entity = _mapper.Map<Product>(dto);
			var result = await _repository.AddProductAsync(entity);
			var inventoryData = new InventoryCreateRequest
			{
				ProductId = result.ProductId,
				SellerId = result.SellerId,
				AvailableQuantity = 0,
				ReorderThreshold = 0
			};
			// We await this so if Inventory fails, the user gets an error
			await _inventoryService.CreateAsync(inventoryData);

			return _mapper.Map<ProductResponseDto>(result);
		}

		public async Task<ProductResponseDto> UpdateProductAsync(Guid id, ProductRequestDto dto)
		{
			var product = await _repository.GetProductByIdAsync(id);
			if (product == null)
				throw new KeyNotFoundException("Product not found");

			_mapper.Map(dto, product);
			await _repository.UpdateProductAsync(product);

			return _mapper.Map<ProductResponseDto>(product);
		}

		public async Task<ProductResponseDto> UpdateProductPriceAsync(Guid id, UpdatePriceDto priceDto)
		{
			if (priceDto.NewPrice <= 0)
				throw new ArgumentException("Price must be greater than zero");

			var product = await _repository.GetProductByIdAsync(id);
			if (product == null)
				throw new KeyNotFoundException("Product not found");

			product.Price = priceDto.NewPrice;
			await _repository.UpdateProductAsync(product);

			return _mapper.Map<ProductResponseDto>(product);
		}

		public async Task<bool> DeleteProductAsync(Guid id)
		{
			//await _repository.DeleteProductAsync(id);
			//return true;

			// 1. Check if product exists first (optional but good for error handling)
			var product = await _repository.GetProductByIdAsync(id);
			if (product == null)
				throw new KeyNotFoundException("Product not found");

			// 2. Delete the associated inventory first
			// Since you already have this method in IInventoryService, use it!
			await _inventoryService.DeleteByProductIdAsync(id);

			// 3. Perform the product delete (soft delete as per your repo)
			await _repository.DeleteProductAsync(id);

			return true;
		}

		public async Task<IEnumerable<ProductResponseDto>> SearchByNameAsync(string name)
		{
			if (string.IsNullOrWhiteSpace(name))
				throw new ArgumentException("Search term cannot be empty");

			var products = await _repository.GetProductsByNameAsync(name);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}

		public async Task<IEnumerable<ProductResponseDto>> FilterByPriceAsync(decimal min, decimal max)
		{
			if (min < 0 || max < min)
				throw new ArgumentException("Invalid price range");

			var products = await _repository.GetProductsByPriceRangeAsync(min, max);
			return _mapper.Map<IEnumerable<ProductResponseDto>>(products);
		}
	}
}