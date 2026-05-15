using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface
{
	public interface IOrderCancellationRepository
	{
		Task<Order?> GetByIdAsync(Guid orderId);
		Task UpdateAsync(Order order);

		Task AddReturnRequestAsync(ReturnRequest returnRequest);
		Task SaveChangesAsync();

	}
}
