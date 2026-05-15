using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.SellerDTO
{
	public class SellerSelfUpdateDTO
	{
		[StringLength(150)]
		public string? StoreName { get; set; }
	}
}
