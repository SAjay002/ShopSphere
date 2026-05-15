using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Auth_Interfaces
{
	public interface IAuditLogRepository
	{
		Task Create(AuditLog auditLog);
	}
}
