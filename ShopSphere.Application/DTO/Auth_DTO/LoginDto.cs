using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class LoginDto
	{
		public Guid UserID { get; set; }
		public string Token { get; set; } = string.Empty;
		public string Password { get; set; } = string.Empty;
		public string Name { get; set; } = string.Empty;
		public string Email { get; set; } = string.Empty;
		public string Role { get; set; } = string.Empty;
		public string Message { get; set; } = string.Empty;
		public DateTime ExpiresAtUtc { get; set; }
		public string? RefreshToken { get; set; }
		public DateTime? RefreshTokenExpiresAtUtc { get; set; }
	}
}
