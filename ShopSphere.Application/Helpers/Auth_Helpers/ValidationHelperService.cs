using System;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;
using ShopSphere.Application.DTO.Auth_DTO;

namespace ShopSphere.Application.Helpers.Auth_Helpers
{
	public class ValidationHelperService
	{
		public static string ValidateRegistration(RegisterDto dto)
		{
			// Password Checks
			if (dto.Password.Length < 8) return "Password must be at least 8 characters long.";
			if (!Regex.IsMatch(dto.Password, @"[A-Z]")) return "Password must contain at least one uppercase letter.";
			if (!Regex.IsMatch(dto.Password, @"[a-z]")) return "Password must contain at least one lowercase letter.";
			if (!Regex.IsMatch(dto.Password, @"[0-9]")) return "Password must contain at least one number.";
			if (!Regex.IsMatch(dto.Password, @"[\W_]")) return "Password must contain at least one special character.";

			// Email Format Check
			var emailRegex = @"^[^@\s]+@[^@\s]+\.(com|in)$";

			if (!Regex.IsMatch(dto.Email, emailRegex, RegexOptions.IgnoreCase))
			{
				return "Invalid email format";
			}

			// Phone Check
			if (dto.Phone.Length != 10 || !dto.Phone.All(char.IsDigit))
				return "Phone number must be exactly 10 digits.";

			return null;
		}
	}
}
