using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Infrastructure.Services.Auth_Services
{
	public class JwtService : IJwtService
	{
		private readonly IUserRepository _userRepository;
		public JwtService(IUserRepository userRepository)
		{
			_userRepository = userRepository;
		}
		public string GenerateToken(Guid userId, string name, string email, string role, string Address,bool isVerified,IConfiguration config)
		{
			var tokenHandler = new JwtSecurityTokenHandler();
			
			var key = Encoding.ASCII.GetBytes(config["Jwt:Key"]);
			var claims = new[]
			{
				new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
				new Claim(ClaimTypes.Name, name),
				new Claim(ClaimTypes.Email, email),
				new Claim(ClaimTypes.Role, role),
				new Claim(ClaimTypes.StreetAddress,Address),
				new Claim(ClaimTypes.Version,isVerified.ToString())
			};
			var tokenDescriptor = new SecurityTokenDescriptor
			{
				Subject = new ClaimsIdentity(new[]
				{
					new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
					new Claim(ClaimTypes.Name, name),
					new Claim(ClaimTypes.Email, email),
					new Claim(ClaimTypes.Role, role),
					new Claim(ClaimTypes.StreetAddress,Address),
					new Claim(ClaimTypes.Version, isVerified.ToString())
			}),
				Expires = DateTime.UtcNow.AddMinutes(1),
				SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
				Issuer = config["Jwt:Issuer"],
				Audience = config["Jwt:Audience"]
			};

			var token = tokenHandler.CreateToken(tokenDescriptor);
			return tokenHandler.WriteToken(token);
		}

		public string GenerateSecureToken(int byteLength)
		{
			var bytes = RandomNumberGenerator.GetBytes(byteLength);
			return WebEncoders.Base64UrlEncode(bytes); 
		}

		public string ComputeSha256(string input)
		{
			var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(input));
			return Convert.ToHexString(bytes); 
		}

		public async Task<(string rawToken, DateTime expiresUtc)> IssueRefreshToken(User user)
		{
			var raw = GenerateSecureToken(32);
			var hash = ComputeSha256(raw);
			var expires = DateTime.UtcNow.AddDays(10); 

			user.RefreshTokenHash = hash;
			user.RefreshTokenExpiry = expires;
			await _userRepository.SaveChangesAsync();

			return (raw, expires);
		}
	}
}
