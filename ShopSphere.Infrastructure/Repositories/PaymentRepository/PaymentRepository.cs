using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories
{
    public class PaymentRepository : IPaymentRepository
    {
        private readonly ShopSphereDbContext _context;
        public PaymentRepository(ShopSphereDbContext context)
        {
            _context = context;
        }
        public async Task AddAsync(PaymentReference payment)
        {
            await _context.PaymentReferences.AddAsync(payment);
            await _context.SaveChangesAsync();
        }
        public async Task<PaymentReference> GetByOrderIdAsync(Guid orderId)
        {
            return await _context.PaymentReferences
                .FirstOrDefaultAsync(p => p.OrderId == orderId);
        }
        public async Task UpdateAsync(PaymentReference payment)
        {
            _context.PaymentReferences.Update(payment);
            await _context.SaveChangesAsync();
        }

		public async Task<IEnumerable<PaymentReference>> GetAllAsync()
		{
			return await _context.PaymentReferences
				.Include(p => p.Order)           // Reference to Order
					.ThenInclude(o => o.Customer) // Reference from Order to User/Customer
				.ToListAsync();
		}
	} 
}
