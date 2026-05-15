using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum;

namespace ShopSphere.Application.Interfaces
{
	public interface INotificationService
	{
		Task CreateNotificationAsync(
			Guid userId,
			string message,
			NotificationCategory category,
			NotificationStatus status
			);

		Task<List<Notification>> GetMyNotificationsAsync(Guid userId);

		Task MarkAsReadAsync(Guid notificationId);
	}
}
