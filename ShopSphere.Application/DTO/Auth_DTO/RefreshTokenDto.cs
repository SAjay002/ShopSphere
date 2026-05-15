using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class RefreshTokenDto
	{
		public string Email { get; set; } = default!;
		public string RefreshToken { get; set; } = default!;
	}

	public class RevokeTokenDto
	{
		public string Email { get; set; } = default!;
	}
}
