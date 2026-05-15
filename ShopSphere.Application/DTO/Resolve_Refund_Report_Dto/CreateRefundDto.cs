using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTOs.ProjectDTO
{
	public class CreateRefundDto
	{
		[Required]
		public Guid ReturnId { get; set; }
	}
}
