using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum;

namespace ShopSphere.Application.Services
{
	public class NotificationService : INotificationService

	{

		private readonly INotificationRepository _notificationRepository;

		public NotificationService(INotificationRepository notificationRepository)

		{

			_notificationRepository = notificationRepository;

		}

		public async Task CreateNotificationAsync(

			Guid userId,

			string message,

			NotificationCategory category,

			NotificationStatus status
			)

		{


			var notification = new Notification

			{

				UserId = userId,

				Message = message,

				Category = category,

				Status = NotificationStatus.Unread,

				CreatedDate = DateTime.UtcNow,



			};

			await _notificationRepository.AddAsync(notification);



		}

		public async Task<List<Notification>> GetMyNotificationsAsync(Guid userId)

		{

			return await _notificationRepository.GetByUserIdAsync(userId);

		}

		public async Task MarkAsReadAsync(Guid notificationId)

		{

			var notify = await _notificationRepository.GetByIdAsync(notificationId);

			if (notify == null)

				throw new Exception("Notification not found");

			notify.Status = NotificationStatus.Read;

			//await _notificationRepository.SaveChangesAsync();

		}

	}

}
