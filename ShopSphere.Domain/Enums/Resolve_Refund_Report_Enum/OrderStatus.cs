using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum
{
	public enum OrderStatus
	{
		Pending = 1,
		Confirmed = 2,
		Shipped = 3,
		Delivered = 4,
		Cancelled =8,
		CancelledByCustomer = 5,
		CancelledBySeller = 6,
		CancelledByOps = 7
	}
}


