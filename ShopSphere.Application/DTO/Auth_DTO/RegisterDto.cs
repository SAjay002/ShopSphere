using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.Auth_DTO
{
	public class RegisterDto
	{
		[Required]
		public string Name { get; set; }

		[Required]
		[MinLength(8, ErrorMessage = "Password must be at least 8 characters long")]
		[RegularExpression(@"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$",
			ErrorMessage = "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character.")]
		public string Password { get; set; }

		//[Required]
		//public string Role { get; set; }

		[Required]
		[EmailAddress(ErrorMessage = "Invalid Email Format")]
		public string Email { get; set; }

		[Required]
		[Phone(ErrorMessage = "Invalid Phone Number")]
		[StringLength(10, MinimumLength = 10, ErrorMessage = "Phone must be 10 digits")]
		public string Phone { get; set; }

		//public string? OtpCode { get; set; }
		//public DateTime? OtpExpiry { get; set; }
	}
}
