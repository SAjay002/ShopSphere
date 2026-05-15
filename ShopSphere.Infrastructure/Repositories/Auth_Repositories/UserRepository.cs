using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
namespace ShopSphere.Infrastructure.Repositories.Auth_Repositories
{
	public class UserRepository :IUserRepository
	{
		private readonly ShopSphereDbContext _shopSphereDbContext;

		public UserRepository(ShopSphereDbContext shopSphereDbContext)
		{
			_shopSphereDbContext = shopSphereDbContext;
		}

		public async Task CreateUser(User user)
		{
			await _shopSphereDbContext.Users.AddAsync(user);
		}

		public async Task<bool> ExistByEmail(string email)
		{
			return await _shopSphereDbContext.Users.AnyAsync(data => data.Email == email);
		}

		public async Task<User> GetUserByEmail(string email)
		{
			var user = await _shopSphereDbContext.Users.FirstOrDefaultAsync(data => data.Email == email);
			return user;
		}

		public async Task<User> GetUserById(Guid id)
		{
			var user = await _shopSphereDbContext.Users.FirstOrDefaultAsync(data =>data.UserId == id);
			return user;
		}

		public Task<int> SaveChangesAsync()
		{
			return _shopSphereDbContext.SaveChangesAsync();
		}
	}
}
