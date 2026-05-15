using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.OrderInterfaces
{
    public interface IOrderRepository
    {
        Task AddAsync(Order order);
		Task<Order> GetByIdAsync(Guid orderId);
        
        Task UpdateAsync(Order order);
        Task<List<Order>> GetAll(Guid userId);
		Task<List<Order>> GetAllOrdersAsync();
	}
}
