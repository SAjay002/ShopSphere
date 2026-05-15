using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class ForgotPasswordOtpDto
	{
		public string Email { get; set; } = default!;
	}

	public class ResetWithOtpDto
	{
		public string Email { get; set; } = default!;
		public string Otp { get; set; } = default!;
		public string NewPassword { get; set; } = default!;
		public string ConfirmPassword { get; set; } = default!;
	}
}
