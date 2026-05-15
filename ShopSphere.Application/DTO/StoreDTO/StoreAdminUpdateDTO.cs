using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.DTO.StoreDTO
{
	public class StoreAdminUpdateDTO
	{
		[StringLength(100)]
		public string? CategoryFocus { get; set; }
		public StoreStatus? Status { get; set; } 
	}
}
