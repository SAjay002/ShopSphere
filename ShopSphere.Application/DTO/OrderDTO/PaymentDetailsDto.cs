using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.OrderDTO
{
	public class PaymentDetailsDto
	{
		public Guid PaymentRefId { get; set; }
		public decimal? Amount { get; set; }
		public string Method { get; set; }
		public string Status { get; set; }
		public Guid OrderId { get; set; }
		public string CustomerName { get; set; }
		public string CustomerEmail { get; set; }
	}
}
