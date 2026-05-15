using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Microsoft.AspNetCore.Http;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class CreateReturnRequestDto
	{
		[Required]
		public Guid OrderItemId { get; set; }

		[Required]
		[Range(1, int.MaxValue)]
		public int Quantity { get; set; }

		[Required]
		[StringLength(500)]
		public string Reason { get; set; } = default!;

		[Required]
		public IFormFile? ProofImage { get; set; } // Add this
	}
}
