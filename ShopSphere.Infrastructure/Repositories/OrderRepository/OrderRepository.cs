using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.OrderInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly ShopSphereDbContext _context;
        public OrderRepository(ShopSphereDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(Order order) 
        {
            await _context.Orders.AddAsync(order);
            await _context.SaveChangesAsync();
        }
        public async Task<Order> GetByIdAsync(Guid orderId)
        {
            return await _context.Orders
                .Include(o => o.OrderItems)
                .Include(o => o.PaymentReferences)
                .FirstOrDefaultAsync(o => o.OrderId == orderId);
        }

       
		public async Task UpdateAsync(Order order)
        {
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();
		}
		public async Task<List<Order>> GetAll(Guid userId)
		{
			return await _context.Orders
				.Where(o => o.CustomerId == userId)
                .Include(oi=>oi.OrderItems)
				.ThenInclude(i => i.Product)
				.Include(o => o.Shipments)
				.ToListAsync();
		}
		public async Task<List<Order>> GetAllOrdersAsync()
		{
			// Use AsNoTracking() for faster performance on Read-Only queries
			return await _context.Orders
				.Include(o => o.OrderItems)
				.OrderByDescending(o => o.OrderDate)
				.AsNoTracking()
				.ToListAsync();
		}
	}
}
