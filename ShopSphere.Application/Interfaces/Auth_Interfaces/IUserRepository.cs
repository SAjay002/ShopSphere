using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Auth_Interfaces
{
	public interface IUserRepository
	{
		Task CreateUser(User user);
		Task<bool> ExistByEmail(string UserEmail);
		Task<User> GetUserByEmail(string UserEmail);
		Task<int> SaveChangesAsync();
		Task<User> GetUserById(Guid id);
	}
}
