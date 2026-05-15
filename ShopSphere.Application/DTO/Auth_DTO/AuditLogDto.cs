using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class AuditLogDto
	{
		[Required]
		public Guid AuditID { get; set; }
		public Guid UserID { get; set; }
		[Required]
		public string Action { get; set; }

		[Required]
		public DateTime Timestamp { get; set; }
	}
}
