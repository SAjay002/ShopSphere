using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.Common;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;
using ShopSphere.Application.Services.ProductServices;
using ShopSphere.Domain.Entities;
namespace ShopSphere.API.Controllers
{
	[ApiController]
	[Route("ShopSphere/products")]
	public class ProductController : ControllerBase
	{
		private readonly IProductService _productService;
		private readonly IImageService _imageService;
		public ProductController(IProductService productService, IImageService imageService)
		{
			_productService = productService;
			_imageService = imageService;
		}

		
		[HttpGet("GetAllProducts")]
		[AllowAnonymous]
		public async Task<IActionResult> GetAllProducts()
		{
			var products = await _productService.GetAllProductsAsync();
			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(products, "Products retrieved successfully", 200));
		}

		[HttpGet("GetProductById/{id:guid}")]
		//[Authorize(Roles = "Customer,Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetProductById(Guid id)
		{
			var product = await _productService.GetProductById(id);

			return Ok(ApiResponse<ProductResponseDto>
				.SuccessResponse(product, "Product retrieved successfully", 200));
		}

		[HttpGet("seller/SellerProducts/{sellerId:guid}")]
		//[Authorize(Roles = "Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetSellerRelatedProducts(Guid sellerId)
		{
			var products = await _productService.GetAllProductsOfSingleSellerAsync(sellerId);
			
			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(products, "Sellers Product retrieved successfully", 200));
		}

		[HttpGet("seller/ProductsWithAttributes/{sellerId:guid}")]
		//[Authorize(Roles = "Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetSellerProductsWithAttributes(Guid sellerId)
		{
			var products = await _productService.GetSellerProductsWithAttributesAsync(sellerId);

			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(products, "Products fetched successfully", 200));
		}

		[HttpGet("SearchProduct")]
		//[Authorize(Roles = "Customer,Seller,Admin")]
		[AllowAnonymous]
		public async Task<IActionResult> GetProductsByName([FromQuery] string name)
		{
			var products = await _productService.SearchByNameAsync(name);

			return Ok(ApiResponse<IEnumerable<ProductResponseDto>>
				.SuccessResponse(products, "Products filtered by price range successfully", 200));
		}

		[HttpGet("PriceRange")]
		[Authorize(Roles = "Customer,Seller,Admin")]
		public async Task<IActionResult> GetProductsByPriceRange(
			[FromQuery] decimal min,
			[FromQuery] decimal max)
		{
			var products = await _productService.FilterByPriceAsync(min, max);
			return Ok(products);
		}

		
		[HttpPost("AddProduct")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> AddProduct([FromBody] ProductRequestDto dto)
		{
			var product = await _productService.AddProductAsync(dto);

			return CreatedAtAction(
				nameof(GetProductById),
				new { id = product.ProductID },
				ApiResponse<ProductResponseDto>
					.SuccessResponse(product, "Product created successfully", 201));
		}

		[HttpPut("UpdateProduct/{id:guid}")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> UpdateProduct(Guid id, [FromBody] ProductRequestDto dto)
		{
			var product = await _productService.UpdateProductAsync(id, dto);

			return Ok(ApiResponse<ProductResponseDto>
			   .SuccessResponse(product, "Product updated successfully", 200));
		}

		[HttpDelete("DeleteProduct/{id:guid}")]
		[Authorize(Roles = "Seller,Admin")]
		public async Task<IActionResult> DeleteProduct(Guid id)
		{
			await _productService.DeleteProductAsync(id);

			return Ok(ApiResponse<bool>
				.SuccessResponse(true, "Product deleted successfully", 200));
		}

		[HttpPost("UploadProductImage")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> UploadProductImage([FromForm] IFormFile file)
		{
			var imageUrl = await _imageService.UploadImageAsync(file);

			return Ok(ApiResponse<object>
			   .SuccessResponse(new { imageUrl }, "Image uploaded successfully", 200));
		}

		[HttpPatch("UpdateProductPrice/{id:guid}")]
		[Authorize(Roles = "Seller")]
		public async Task<IActionResult> UpdateProductPrice(Guid id, [FromBody] UpdatePriceDto priceDto)
		{
			await _productService.UpdateProductPriceAsync(id, priceDto);

			return Ok(ApiResponse<bool>
				.SuccessResponse(true, "Price updated successfully", 200));
		}
	}
}