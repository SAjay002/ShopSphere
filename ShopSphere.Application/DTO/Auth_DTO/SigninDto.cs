using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class SigninDto
	{
		public string Email { get; set; } = string.Empty;

		public string Password { get; set; } = string.Empty;
	}
}
