using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Auth_Repositories
{
	public class AuditLogRepository : IAuditLogRepository
	{
		private readonly ShopSphereDbContext _shopSphereDbContext;
		public AuditLogRepository(ShopSphereDbContext shopSphereDbContext)
		{
			_shopSphereDbContext = shopSphereDbContext;
		}

		public async Task Create(AuditLog auditLog)
		{
			await _shopSphereDbContext.AddAsync(auditLog);
			await _shopSphereDbContext.SaveChangesAsync(); // Critical for persistence
		}
	}
}
