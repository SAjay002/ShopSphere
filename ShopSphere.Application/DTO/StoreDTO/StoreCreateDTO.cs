using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.StoreDTO
{
	public class StoreCreateDTO
	{
		[Required]
		public Guid SellerID { get; set; }
		[StringLength(100)]
		public string? CategoryFocus { get; set; }
	}
}
