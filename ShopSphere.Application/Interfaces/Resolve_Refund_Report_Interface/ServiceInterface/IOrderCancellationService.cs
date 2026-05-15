using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface
{
	public interface IOrderCancellationService
	{
		Task CancelAsync(Guid orderId, Guid customerId);
		Task SellerCancelAsync(Guid orderId);
		Task OpsCancelAsync(Guid orderId);
	}
}
