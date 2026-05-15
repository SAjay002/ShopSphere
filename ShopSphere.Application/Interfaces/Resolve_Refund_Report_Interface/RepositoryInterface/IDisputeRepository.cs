using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface
{
	public interface IDisputeRepository
	{
		Task AddAsync(Dispute dispute);
		Task<Dispute?> GetByIdAsync(Guid disputeId);
		Task<List<Dispute>> GetByOrderIdAsync(Guid orderId);
		Task<bool> HasActiveDisputeAsync(Guid orderItemId);
		Task UpdateAsync(Dispute dispute);
		Task<IEnumerable<DisputeViewDto>> GetByCustomerAsync(Guid customerId);
		Task<List<Dispute>> GetAllAsync();
		Task<IEnumerable<DisputeViewDto>> GetBySellerAsync(Guid sellerId);
	}
}
