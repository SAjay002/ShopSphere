using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using ShopSphere.Application.DTO;
using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.Common;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;


namespace ShopSphere.Application.Services.Resolve_Refund_Report_Service
{
	public class ReturnRequestService : IReturnRequestService
	{

		private readonly IReturnRequestRepository _repository;
		private readonly IMapper _mapper;
		private readonly IRefundService _refundService;
		private readonly IImageService _imageService;
		private readonly IInventoryService _inventoryService;
		public ReturnRequestService(
			IReturnRequestRepository repository,
			IMapper mapper
			,
			IRefundService refundService
			,
			IInventoryService inventoryService,
			IImageService imageService)
		{
			_repository = repository;
			_mapper = mapper;
			_refundService = refundService;
			_inventoryService = inventoryService;
			_imageService = imageService;
		}

		public async Task<ReturnResponseDto> CreateAsync(CreateReturnRequestDto dto)
		{

			var orderItem = await _repository
				.GetOrderItemWithDetailsAsync(dto.OrderItemId)
				?? throw new Exception("Order item not found");


			if (orderItem.Order.Status != OrderStatus.Delivered)
				throw new Exception("Return allowed only for delivered items");

			if (dto.Quantity > orderItem.Quantity)
				throw new Exception("Return quantity exceeds purchased quantity");


			var existingReturns = await _repository
				.GetByOrderItemIdAsync(dto.OrderItemId);

			var alreadyReturnedQty = existingReturns
				.Where(r => r.Status != ReturnStatus.Rejected)
				.Sum(r => r.Quantity);

			if (alreadyReturnedQty + dto.Quantity > orderItem.Quantity)
				throw new Exception("Return exceeds remaining quantity");

			string? imageUrl = null;
			if (dto.ProofImage != null)
			{
				// We pass "return-proofs" as the virtual folder name
				imageUrl = await _imageService.UploadImageAsync(dto.ProofImage);
			}

			var entity = new ReturnRequest
			{
				ReturnId = Guid.NewGuid(),
				OrderItemId = dto.OrderItemId,
				Quantity = dto.Quantity,
				Reason = dto.Reason,
				RequestedDate = DateOnly.FromDateTime(DateTime.UtcNow),
				Status = ReturnStatus.Requested,
				ProofImagePath = imageUrl
			};
				
			await _repository.AddAsync(entity);


			return _mapper.Map<ReturnResponseDto>(entity);
		}

		public async Task<ReturnResponseDto> GetAsync(Guid returnId)
		{
			
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId)
					?? throw new KeyNotFoundException("Return not found");

				return _mapper.Map<ReturnResponseDto>(entity);
		}

		public async Task<List<ReturnResponseDto>> GetByCustomerAsync(Guid customerId)
		{
			if (customerId == Guid.Empty)
				throw new ArgumentException("A valid Customer ID must be provided.");

			var entities = await _repository.GetByCustomerIdAsync(customerId);

			return entities.Select(r => new ReturnResponseDto
			{
				ReturnId = r.ReturnId,
				OrderItemId = r.OrderItemId,
				Quantity = r.Quantity,
				Reason = r.Reason,
				Status = r.Status.ToString(),
				RequestedDate = r.RequestedDate,
				ProofImagePath = r.ProofImagePath,
				// Map the product details from the included entity
				ProductName = r.OrderItem?.Product?.Name ?? "Unknown Product"
			}).ToList();
		}

		public async Task<bool> ApproveAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId) ?? throw new KeyNotFoundException("Return not found");
				if (entity.Status == ReturnStatus.Requested || entity.Status == ReturnStatus.RequestInfo)
				{
					entity.Status = ReturnStatus.Approved;
					int result = await _repository.UpdateAsync(entity);
					return result > 0;
				}
				else throw new Exception($"Invalid transition from {entity.Status} to Approved");
		}

		public async Task<bool> RejectAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId) ?? throw new KeyNotFoundException("Return not found");

				if (entity.Status == ReturnStatus.Requested || entity.Status == ReturnStatus.RequestInfo)
				{
					entity.Status = ReturnStatus.Rejected;
					int result = await _repository.UpdateAsync(entity);
					return result > 0;
				}
				else throw new Exception($"Invalid transition from {entity.Status} to Rejected");
			
		}


		public async Task<bool> EscalateAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId) ?? throw new KeyNotFoundException("Return not found");
				if (entity.Status == ReturnStatus.Requested || entity.Status == ReturnStatus.RequestInfo)
				{
					entity.Status = ReturnStatus.Escalated;
					int result = await _repository.UpdateAsync(entity);
					return result > 0;	
				}
				else throw new Exception("Only Requested or RequestInfo items can be escalated.");
		}


		public async Task<bool> ForceApproveAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				int result = await UpdateStatus(returnId, ReturnStatus.Escalated, ReturnStatus.ForceApproved);
				return result > 0;

		}

		public async Task<bool> ForceRejectAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				int result = await UpdateStatus(returnId, ReturnStatus.Escalated, ReturnStatus.ForceRejected);
				return result > 0;

		}

		public async Task<bool> SchedulePickupAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId);

				if (entity == null)
					throw new KeyNotFoundException("Return not found");

			ReturnStatus a = entity.Status;

				if (a == ReturnStatus.Approved || a == ReturnStatus.ForceApproved)
				{
					int result = await UpdateStatus(returnId, a, ReturnStatus.PickupScheduled);
					return result > 0;
				}
				else
				{
					throw new InvalidOperationException($"Cannot schedule pickup. Status is {a}, but must be Approved or ForceApproved.");
				}
			
		}

		public async Task<ReturnResponseDto> MarkReceivedAsync(Guid returnId)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var returnRequest = await _repository.GetByIdWithInventoryDetailsAsync(returnId)
					?? throw new KeyNotFoundException("Return not found");
				await UpdateStatus(returnId, ReturnStatus.PickupScheduled, ReturnStatus.Received);

				var inventory = await _inventoryService.GetByProductAndSellerAsync(
					returnRequest.OrderItem.ProductId,
					returnRequest.OrderItem.Product.SellerId);

				await _inventoryService.AdjustStockAsync(inventory.InventoryId, new StockAdjustmentRequest
				{
					DeltaQuantity = returnRequest.Quantity
				});

				await _refundService.CreateAsync(new CreateRefundDto { ReturnId = returnId });
				await _repository.SaveChangesAsync();

				return _mapper.Map<ReturnResponseDto>(returnRequest);
			
		}


		private async Task<int> UpdateStatus(Guid returnId, ReturnStatus expected, ReturnStatus next)
		{
				if (returnId == Guid.Empty)
				{
					throw new ArgumentException("A valid Return ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(returnId)
					?? throw new KeyNotFoundException("Return not found");


				if (entity.Status != expected)
					throw new Exception("Invalid state transition");

				entity.Status = next;
				return await _repository.UpdateAsync(entity);
			
		}
		public async Task<List<ReturnResponseOpsDto>> GetAllAsync()
		{
			var entities = await _repository.GetAllAsync();

			// Use ReturnResponseOpsDto here to match the method signature
			return entities.Select(r => new ReturnResponseOpsDto
			{
				ReturnId = r.ReturnId,
				OrderItemId = r.OrderItemId,
				OrderRef = r.OrderItem?.Order?.OrderId.ToString().Substring(0, 8).ToUpper() ?? "N/A",
				CustomerName = r.OrderItem?.Order?.Customer?.Name ?? "Guest User",
				ProductName = r.OrderItem.Product.Name ?? "Unknown Product",
				Quantity = r.Quantity,
				Amount = (r.OrderItem?.UnitPrice ?? 0) * r.Quantity,
				Reason = r.Reason,
				Status = r.Status.ToString(),
				RequestedDate = r.RequestedDate,
				ProofImagePath = r.ProofImagePath
			}).ToList();
		}

		public async Task<List<ReturnResponseOpsDto>> GetReturnsByUserIdAsync(string userId)
		{
			// 1. Ask repo for the SellerID (Guid?) linked to this UserID (string)
			// The Repository handles parsing the string to Guid
			//var sellerId = await _repository.GetSellerIdByUserIdAsync(userId);

			// If the user isn't a seller, or the ID is invalid, return empty list
			//if (sellerId == null)
			//{
			//	return new List<ReturnResponseOpsDto>();
			//}

			// 2. Use the .Value of the nullable Guid to fetch records
			var sellerId = Guid.Parse(userId);
			var entities = await _repository.GetBySellerIdAsync(sellerId);

			// 3. Map to DTO (Matches your ShopSphere DTO structure)
			return entities.Select(r => new ReturnResponseOpsDto
			{
				ReturnId = r.ReturnId,
				OrderItemId = r.OrderItemId,
				// Using OrderId to create the OrderRef string
				OrderRef = r.OrderItem?.Order?.OrderId.ToString().Substring(0, 8).ToUpper() ?? "N/A",
				CustomerName = r.OrderItem?.Order?.Customer?.Name ?? "Guest User",
				ProductName = r.OrderItem?.Product?.Name ?? "Unknown Product",
				Quantity = r.Quantity,
				Amount = (r.OrderItem?.UnitPrice ?? 0) * r.Quantity,
				Reason = r.Reason,
				Status = r.Status.ToString(),
				RequestedDate = r.RequestedDate,
				ProofImagePath = r.ProofImagePath
			}).ToList();
		}

	}
}