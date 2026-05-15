using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.SellerDTO
{
	public class SellerCreateDTO
	{
		[Required]
		public Guid UserID { get; set; }
		[StringLength(150)]
		public string? StoreName { get; set; }
	}
}
