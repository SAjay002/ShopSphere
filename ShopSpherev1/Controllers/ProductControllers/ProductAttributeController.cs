using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;

namespace ShopSpherev1.Controllers.ProductControllers
{
	[ApiController]
	[Route("ShopSphere/ProductAttributes")]
	[Authorize(Roles = "Seller")]
	public class ProductAttributeController : ControllerBase
	{
		private readonly IProductAttributeService _service;

		public ProductAttributeController(IProductAttributeService service)
		{
			_service = service;
		}

		[HttpGet("GetAttributeById/{id:guid}")]
		public async Task<IActionResult> GetById(Guid id)
		{
			var data = await _service.GetProductAttributeByIdAsync(id);

			return Ok(ApiResponse<ProductAttributeResponseDto>
				.SuccessResponse(data, "Product attribute retrieved successfully", 200));
		}

		[HttpPost("AddAttribute")]
		public async Task<IActionResult> Create([FromBody] ProductAttributeRequestDto dto)
		{

			var data = await _service.AddProductAttributeAsync(dto);

			return Created(string.Empty,
				ApiResponse<ProductAttributeResponseDto>
					.SuccessResponse(data, "Product attribute created successfully", 201));
		}

		[HttpPut("UpdateAttribute/{id:guid}")]
		public async Task<IActionResult> Update(Guid id, [FromBody] ProductAttributeRequestDto dto)
		{
			var data = await _service.UpdateProductAttributeAsync(id, dto);

			return Ok(ApiResponse<ProductAttributeResponseDto>
				.SuccessResponse(data, "Product attribute updated successfully", 200));
		}

		[HttpDelete("DeleteAttribute/{id:guid}")]
		public async Task<IActionResult> Delete(Guid id)
		{
			await _service.DeleteProductAttributeAsync(id);

			return Ok(ApiResponse<bool>
				.SuccessResponse(true, "Product attribute deleted successfully", 200));
		}
	}
}