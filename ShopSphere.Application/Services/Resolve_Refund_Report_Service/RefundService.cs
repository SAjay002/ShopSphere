using AutoMapper;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Services.Resolve_Refund_Report_Service
{
	public class RefundService : IRefundService
	{
		private readonly IRefundRepository _repository;
		private readonly IMapper _mapper;

		public RefundService(
			IRefundRepository repository,
			IMapper mapper)
		{
			_repository = repository;
			_mapper = mapper;
		}


		public async Task<RefundResponseDto> CreateAsync(CreateRefundDto dto)
		{
				if (dto == null || dto.ReturnId == Guid.Empty)
				{
					throw new ArgumentException("Invalid refund request data.");
				}

				var returnEntity = await _repository
					.GetReturnWithOrderAsync(dto.ReturnId);

				if (returnEntity == null)
				{
					throw new KeyNotFoundException("Return not found");
				}

				//if (returnEntity.Status != ReturnStatus.Received)
				//{
				//	throw new InvalidOperationException("Refund allowed only after return received");
				//}

				var existing = await _repository
					.GetByReturnIdAsync(dto.ReturnId);

				//if (existing != null)
				//{
				//	throw new InvalidOperationException("Refund already exists");
				//}

				var orderItem = returnEntity.OrderItem;

				if (orderItem == null || orderItem.UnitPrice == null)
					throw new NullReferenceException("Order item price not found");

				if (returnEntity.OrderItem != null)
				{
					orderItem = returnEntity.OrderItem;
				}

				var amount = orderItem.UnitPrice * returnEntity.Quantity;

				var entity = new Refund
				{
					RefundId = Guid.NewGuid(),
					ReturnId = dto.ReturnId,
					Amount = amount,
					Status = RefundStatus.Initiated
				};

				await _repository.AddAsync(entity);

				return _mapper.Map<RefundResponseDto>(entity);
		}

		public async Task<RefundResponseDto> GetAsync(Guid refundId)
		{
				if (refundId == Guid.Empty)
				{
					throw new ArgumentException("A valid Refund ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(refundId)
					?? throw new KeyNotFoundException("Refund not found");

				return _mapper.Map<RefundResponseDto>(entity);
		}

		public async Task<RefundResponseDto> GetByOrderAsync(Guid orderId)
		{
			
				if (orderId == Guid.Empty)
				{
					throw new ArgumentException("A valid Order ID must be provided.");
				}

				var entity = await _repository.GetByOrderIdAsync(orderId)
					?? throw new KeyNotFoundException("Refund not found");

				return _mapper.Map<RefundResponseDto>(entity);
		}
		public async Task<bool> ProcessAsync(Guid refundId)
		{
				if (refundId == Guid.Empty)
				{
					throw new ArgumentException("A valid Refund ID must be provided to process the request.");
				}

				var entity = await _repository.GetByIdAsync(refundId)
					?? throw new KeyNotFoundException("Refund not found");

				entity.Status = RefundStatus.Completed;
				entity.ProcessedDate = DateOnly.FromDateTime(DateTime.UtcNow);

				int rowaffected = await _repository.UpdateAsync(entity);
				return rowaffected > 0;
		}
		public async Task<bool> FailAsync(Guid refundId)
		{
				if (refundId == Guid.Empty)
				{
					throw new ArgumentException("A valid Refund ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(refundId)
					?? throw new KeyNotFoundException("Refund not found");

				if (entity.Status != RefundStatus.Initiated)
					throw new Exception("Invalid state transition");

				entity.Status = RefundStatus.Failed;

				int rowAffected = await _repository.UpdateAsync(entity);

				return rowAffected > 0;

		}

		public async Task<IEnumerable<RefundResponseDto>> GetByCustomerAsync(Guid customerId)
		{
			var refunds = await _repository.GetByCustomerIdAsync(customerId);

			return refunds.Select(r => new RefundResponseDto
			{
				RefundId = r.RefundId,
				Amount = r.Amount,
				Status = r.Status.ToString(),
				ProcessedDate = r.ProcessedDate,
				ProductName = r.Return?.OrderItem?.Product?.Name ?? "Unknown Product",
				// Pull the reason from the ReturnRequest
				Reason = r.Return?.Reason ?? "Order Cancellation"
			});
		}

		public async Task<List<RefundDto>> GetAllAsync()
		{
			var entities = await _repository.GetAllAsync();
			return entities.Select(rf => new RefundDto(
				rf.RefundId,
				rf.Return?.OrderItem?.Order?.OrderId.ToString().Substring(0, 8).ToUpper() ?? "N/A",
				rf.Return?.OrderItem?.Order?.Customer?.Name ?? "Guest",
				rf.Amount ?? 0,
				rf.Status.ToString(),
				rf.ProcessedDate
			)).ToList();
		}

	}
}