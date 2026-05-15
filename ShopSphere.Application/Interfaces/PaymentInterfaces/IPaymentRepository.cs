using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;
namespace ShopSphere.Application.Interfaces
{
    public interface IPaymentRepository
    {
       Task AddAsync(PaymentReference paymentReference);
        Task<PaymentReference> GetByOrderIdAsync(Guid orderId); 
        Task UpdateAsync(PaymentReference payment);
		Task<IEnumerable<PaymentReference>> GetAllAsync();
	}
}
