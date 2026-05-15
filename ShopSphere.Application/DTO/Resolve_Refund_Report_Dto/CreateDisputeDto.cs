using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using Microsoft.AspNetCore.Http;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class CreateDisputeDto
	{
		[Required]
		public Guid OrderItemId { get; set; }

		[Required]
		[MaxLength(255)]
		public string Issue { get; set; } = string.Empty;

		[Required]
		public string RaisedBy { get; set; } = string.Empty;

		[Required]
		public IFormFile? ProofImage { get; set; } // Add this
	}
}
