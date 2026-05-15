using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class VerifyOtpDto
	{
		public string Email { get; set; } = string.Empty;
		public string Otp { get; set; } = string.Empty;
	}
}
