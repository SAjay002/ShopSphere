using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;


namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface
{
	public interface IReturnRequestRepository
	{
		Task AddAsync(ReturnRequest entity);
		Task<int> UpdateAsync(ReturnRequest entity);
		Task<ReturnRequest?> GetByIdAsync(Guid returnId);
		Task<List<ReturnRequest>> GetByOrderItemIdAsync(Guid orderItemId);

		Task<OrderItem?> GetOrderItemWithDetailsAsync(Guid orderItemId);
		Task<List<ReturnRequest>> GetByCustomerIdAsync(Guid customerId);
		Task<ReturnRequest?> GetByIdWithInventoryDetailsAsync(Guid returnId);
		Task SaveChangesAsync();

		Task<List<ReturnRequest>> GetAllAsync();
		Task<List<ReturnRequest>> GetBySellerIdAsync(Guid sellerId);

		Task<Guid?> GetSellerIdByUserIdAsync(string userId);


	}
}
