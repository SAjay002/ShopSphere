using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface
{
	public interface IRefundRepository
	{
		Task AddAsync(Refund entity);
		Task<int> UpdateAsync(Refund entity);
		Task<Refund?> GetByIdAsync(Guid refundId);
		Task<Refund?> GetByReturnIdAsync(Guid returnId);
		Task<Refund?> GetByOrderIdAsync(Guid orderId);
		Task<ReturnRequest?> GetReturnWithOrderAsync(Guid returnId);

		Task<IEnumerable<Refund>> GetByCustomerIdAsync(Guid customerId);
		Task<List<Refund>> GetAllAsync();
	}
}
