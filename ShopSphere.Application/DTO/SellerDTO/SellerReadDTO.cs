using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.DTO.SellerDTO
{
	public class SellerReadDTO
	{
		public Guid SellerID { get; set; }
		public Guid UserID { get; set; }
		public string? StoreName { get; set; }
		public String ComplianceStatus { get; set; }
	}
}
