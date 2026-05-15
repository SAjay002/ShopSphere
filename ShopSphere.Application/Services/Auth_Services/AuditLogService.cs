using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Services.Auth_Services
{
	public class AuditLogService
	{
		private readonly IAuditLogRepository _auditLogRepository;
		private readonly IUserRepository _userRepository; // Needed to get UserID from Email

		public AuditLogService(IAuditLogRepository auditLogRepository, IUserRepository userRepository)
		{
			_auditLogRepository = auditLogRepository;
			_userRepository = userRepository;
		}

		public async Task LogAction(string email, string action)
		{
			var user = await _userRepository.GetUserByEmail(email);

			var log = new AuditLog
			{
				AuditId = Guid.NewGuid(),
				UserId = user?.UserId ?? Guid.Empty, // Log even if user fetch fails
				Action = action,
				Timestamp = DateTime.UtcNow
			};

			await _auditLogRepository.Create(log);
			// Ensure your repository or Unit of Work saves changes to the DB
		}
	}
}
