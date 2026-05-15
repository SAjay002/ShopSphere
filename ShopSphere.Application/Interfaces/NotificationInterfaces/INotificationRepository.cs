using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces
{
	public interface INotificationRepository

	{

		Task AddAsync(Notification notification);

		Task<List<Notification>> GetByUserIdAsync(Guid userId);

		Task<Notification> GetByIdAsync(Guid id);

	

	}
}
