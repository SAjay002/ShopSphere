using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository
{
	public class ReturnRequestRepository : IReturnRequestRepository
	{
		private readonly ShopSphereDbContext _context;

		public ReturnRequestRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task<OrderItem?> GetOrderItemWithDetailsAsync(Guid orderItemId)
		{
			return await _context.OrderItems
				.Include(o => o.Order)
				.Include(o => o.Product)
				.FirstOrDefaultAsync(o => o.OrderItemId == orderItemId);
		}

		public async Task AddAsync(ReturnRequest entity)
		{
			_context.ReturnRequests.Add(entity);
			await _context.SaveChangesAsync();
		}

		public async Task<int> UpdateAsync(ReturnRequest entity)
		{
			_context.ReturnRequests.Update(entity);
			return await _context.SaveChangesAsync();
		}

		public async Task<ReturnRequest?> GetByIdAsync(Guid returnId)
		{
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
				.ThenInclude(o => o!.Order)
				.FirstOrDefaultAsync(r => r.ReturnId == returnId);
		}

		public async Task<ReturnRequest?> GetByIdWithInventoryDetailsAsync(Guid returnId)
		{
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi!.Product) // Needed for Inventory update
				.Include(r => r.Refunds) // Needed if you check existing refunds
				.FirstOrDefaultAsync(r => r.ReturnId == returnId);
		}
		public async Task<List<ReturnRequest>> GetByOrderItemIdAsync(Guid orderItemId)
		{
			return await _context.ReturnRequests
				.Where(r => r.OrderItemId == orderItemId)
				.ToListAsync();
		}

		public async Task<List<ReturnRequest>> GetByCustomerIdAsync(Guid customerId)
		{
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi!.Order)
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi!.Product) // <--- THIS IS THE MISSING LINK
				.Where(r => r.OrderItem!.Order.CustomerId == customerId)
				.ToListAsync();
		}

		public async Task<List<ReturnRequest>> GetAllAsync()
		{
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi.Order)
						.ThenInclude(o => o.Customer) // Property name in Order entity
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi.Product)
				.AsNoTracking()
				.ToListAsync();
		}

		public async Task SaveChangesAsync()
		{
			await _context.SaveChangesAsync();
		}


		public async Task<Guid?> GetSellerIdByUserIdAsync(string userId)
		{
			// 1. Safely parse the string to a Guid to match your entity type
			if (!Guid.TryParse(userId, out Guid userGuid))
			{
				return null;
			}

			// 2. Query the context using the parsed Guid
			var seller = await _context.Sellers
				.AsNoTracking()
				.FirstOrDefaultAsync(s => s.UserId == userGuid);

			return seller?.SellerId;
		}

		public async Task<List<ReturnRequest>> GetBySellerIdAsync(Guid sellerId)
		{
			// Using your existing Include logic but ensuring the SellerId filter is applied
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi.Order)
						.ThenInclude(o => o.Customer)
				.Include(r => r.OrderItem)
					.ThenInclude(oi => oi.Product)
				.Where(r => r.OrderItem.Product.SellerId == sellerId)
				.AsNoTracking()
				.ToListAsync();
		}

	}
}
