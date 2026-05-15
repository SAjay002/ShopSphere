using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface
{
	public interface IReturnRequestService
	{
		Task<ReturnResponseDto> CreateAsync(CreateReturnRequestDto dto);
		Task<ReturnResponseDto> GetAsync(Guid returnId);
		Task<List<ReturnResponseDto>> GetByCustomerAsync(Guid customerId);

		Task<bool> ApproveAsync(Guid returnId);
		Task<bool> RejectAsync(Guid returnId);

		Task<bool> EscalateAsync(Guid returnId);
		Task<bool> ForceApproveAsync(Guid returnId);
		Task<bool> ForceRejectAsync(Guid returnId);

		Task<bool> SchedulePickupAsync(Guid returnId);
		Task<ReturnResponseDto> MarkReceivedAsync(Guid returnId);

		Task<List<ReturnResponseOpsDto>> GetAllAsync();
		Task<List<ReturnResponseOpsDto>> GetReturnsByUserIdAsync(string userId);
	}
}
