using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository
{
	public class OrderCancellationRepository : IOrderCancellationRepository
	{
		private readonly ShopSphereDbContext _context;

		public OrderCancellationRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task<Order?> GetByIdAsync(Guid orderId)
		{
			return await _context.Orders
				.Include(o => o.Shipments)
				// Add these two lines to load the data needed for inventory/refunds
				.Include(o => o.OrderItems)
					.ThenInclude(oi => oi.Product)
				.FirstOrDefaultAsync(o => o.OrderId == orderId);
		}

		public async Task UpdateAsync(Order order)
		{
			_context.Orders.Update(order);
			await _context.SaveChangesAsync();
		}
		public async Task AddReturnRequestAsync(ReturnRequest returnRequest)
		{
			if (returnRequest == null) throw new ArgumentNullException(nameof(returnRequest));

			await _context.ReturnRequests.AddAsync(returnRequest);
			// We call SaveChangesAsync here to ensure the ReturnId exists 
			// before the Refund logic tries to link to it.
			await _context.SaveChangesAsync();
		}
		public async Task SaveChangesAsync()
		{
			// This is the core EF Core command that pushes all tracked changes
			// (Returns, Refunds, Inventory, and Orders) to the database.
			await _context.SaveChangesAsync();
		}
	}
}
