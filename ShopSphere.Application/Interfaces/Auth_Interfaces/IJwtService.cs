using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.Extensions.Configuration;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Auth_Interfaces
{
	public interface IJwtService
	{
		string GenerateToken(Guid userId, string name, string email, string role,string Address,bool isVerified, IConfiguration config);

		string GenerateSecureToken(int byteLength);

		string ComputeSha256(string input);

		Task<(string rawToken, DateTime expiresUtc)> IssueRefreshToken(User user);
	}
}
