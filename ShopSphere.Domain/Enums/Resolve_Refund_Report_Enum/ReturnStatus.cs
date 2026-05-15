using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum
{
	public enum ReturnStatus
	{
		Requested = 1,
		RequestInfo = 2,
		Approved = 3,
		Rejected = 4,
		Escalated = 5,
		ForceApproved = 6,
		ForceRejected = 7,
		PickupScheduled = 8,
		Received = 9
	}
}
