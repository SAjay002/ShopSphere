using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface
{
	public interface IDisputeService
	{
		Task<DisputeResponseDto> CreateAsync(CreateDisputeDto dto);
		Task<DisputeResponseDto> GetAsync(Guid disputeId);
		Task<List<DisputeResponseDto>> GetByOrderAsync(Guid orderId);
		Task RespondAsync(Guid disputeId, string response);
		Task ResolveAsync(Guid disputeId, string resolutionNote, string resolutionType, Guid resolvedBy);
		Task CloseAsync(Guid disputeId);
		Task<IEnumerable<DisputeViewDto>> GetByCustomerAsync(Guid customerId);
		Task<List<DisputeViewDto>> GetAllAsync();

		Task<IEnumerable<DisputeViewDto>> GetBySellerAsync(Guid sellerId);

	}
}
