using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories
{
	public class NotificationRepository : INotificationRepository

	{

		private readonly ShopSphereDbContext _context;

		public NotificationRepository(ShopSphereDbContext context)

		{

			_context = context;

		}

		public async Task AddAsync(Notification notification)

		{

			await _context.Notifications.AddAsync(notification);
			await _context.SaveChangesAsync();

		}

		public async Task<List<Notification>> GetByUserIdAsync(Guid userId)

		{

			return await _context.Notifications

				.Where(n => n.UserId == userId)

				.OrderByDescending(n => n.CreatedDate)

				.ToListAsync();

		}

		public async Task<Notification> GetByIdAsync(Guid id)

		{

			return await _context.Notifications

				.FirstOrDefaultAsync(n => n.NotificationId == id);

		}

		

	}


}
