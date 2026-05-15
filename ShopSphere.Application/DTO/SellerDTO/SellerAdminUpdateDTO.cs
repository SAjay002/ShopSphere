using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.DTO.SellerDTO
{
	public class SellerAdminUpdateDTO
	{
		[StringLength(150, MinimumLength = 3, ErrorMessage = "Store name must be between 3 and 150 characters.")]
		public string? StoreName { get; set; }
		[EnumDataType(typeof(SellerComplianceStatus))]
		public SellerComplianceStatus? ComplianceStatus { get; set; }
	}
}
