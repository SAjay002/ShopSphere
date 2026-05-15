using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository
{
	public class RefundRepository : IRefundRepository
	{
		private readonly ShopSphereDbContext _context;

		public RefundRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task AddAsync(Refund entity)
		{
			_context.Refunds.Add(entity);
			await _context.SaveChangesAsync();
		}

		public async Task<int> UpdateAsync(Refund entity)
		{
			_context.Refunds.Update(entity);
			 return await _context.SaveChangesAsync();
		}

		public async Task<Refund?> GetByIdAsync(Guid refundId)
		{
			return await _context.Refunds
				.Include(r => r.Return)
				.ThenInclude(rt => rt.OrderItem)
				.ThenInclude(oi => oi!.Order)
				.FirstOrDefaultAsync(r => r.RefundId == refundId);
		}

		public async Task<Refund?> GetByReturnIdAsync(Guid returnId)
		{
			return await _context.Refunds
				.FirstOrDefaultAsync(r => r.ReturnId == returnId);
		}

		public async Task<Refund?> GetByOrderIdAsync(Guid orderId)
		{
			return await _context.Refunds
				.Include(r => r.Return)
				.ThenInclude(rt => rt.OrderItem)
				.Where(r => r.Return.OrderItem!.OrderId == orderId)
				.FirstOrDefaultAsync();
		}

		public async Task<ReturnRequest?> GetReturnWithOrderAsync(Guid returnId)
		{
			return await _context.ReturnRequests
				.Include(r => r.OrderItem)
				.ThenInclude(oi => oi!.Order)
				.FirstOrDefaultAsync(r => r.ReturnId == returnId);
		}
		public async Task<IEnumerable<Refund>> GetByCustomerIdAsync(Guid customerId)
		{
			return await _context.Refunds
				.Include(r => r.Return)
					.ThenInclude(rt => rt.OrderItem)
					.ThenInclude(oi => oi.Product) // Ensure Product is included
				.Where(r => r.Return.OrderItem.Order.CustomerId == customerId)
				.ToListAsync();
		}
		public async Task<List<Refund>> GetAllAsync()
		{
			return await _context.Refunds
				.Include(rf => rf.Return)
					.ThenInclude(r => r.OrderItem)
						.ThenInclude(oi => oi.Order)
							.ThenInclude(o => o.Customer) // Property name in Order entity
				.AsNoTracking()
				.ToListAsync();
		}
	}
}