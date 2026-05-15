using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface
{
	public interface IRefundService
	{
		Task<RefundResponseDto> CreateAsync(CreateRefundDto dto);
		Task<RefundResponseDto> GetAsync(Guid refundId);
		Task<RefundResponseDto> GetByOrderAsync(Guid orderId);
		Task<bool> ProcessAsync(Guid refundId);
		Task<bool> FailAsync(Guid refundId);

		Task<IEnumerable<RefundResponseDto>> GetByCustomerAsync(Guid customerId);

		Task<List<RefundDto>> GetAllAsync();

	}
}
