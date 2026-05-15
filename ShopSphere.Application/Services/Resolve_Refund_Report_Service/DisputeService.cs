using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Common;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Services.Resolve_Refund_Report_Service
{
	public class DisputeService : IDisputeService
	{
		private readonly IDisputeRepository _repository;
		private readonly IImageService _imageService;
		private readonly IReturnRequestRepository _returnRepository;
		private readonly IRefundService _refundService;
		private readonly IInventoryService _inventoryService;

		public DisputeService(IDisputeRepository repository,IImageService image, IReturnRequestRepository returnRequestRepository,
			IRefundService refundService, IInventoryService inventoryService
		)
		{
			_repository = repository;
			_imageService = image;
			_inventoryService = inventoryService;
			_refundService = refundService;
			_returnRepository = returnRequestRepository;
		}

		public async Task<DisputeResponseDto> CreateAsync(CreateDisputeDto dto)
		{
				if (dto == null || dto.OrderItemId == Guid.Empty)
				{
					throw new ArgumentException("Dispute request data or Order Item ID is missing.");
				}

				if (await _repository.HasActiveDisputeAsync(dto.OrderItemId))
					throw new InvalidOperationException("Active dispute already exists");

				string? imageUrl = null;
				if (dto.ProofImage != null)
				{
					// Using "disputes" as the folder name for organization
					imageUrl = await _imageService.UploadImageAsync(dto.ProofImage);
				}

				var entity = new Dispute
				{
					DisputeId = Guid.NewGuid(),
					OrderItemId = dto.OrderItemId,
					Issue = dto.Issue,
					RaisedBy = dto.RaisedBy,
					Status = DisputeStatus.Open,
					ProofImagePath = imageUrl
				};

				await _repository.AddAsync(entity);

				return Map(entity);
		}

		public async Task<DisputeResponseDto> GetAsync(Guid disputeId)
		{
				if (disputeId == Guid.Empty)
				{
					throw new ArgumentException("A valid Dispute ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(disputeId)
					?? throw new KeyNotFoundException("Dispute not found");

				return Map(entity);
		}

		public async Task<List<DisputeResponseDto>> GetByOrderAsync(Guid orderId)
		{
				if (orderId == Guid.Empty)
				{
					throw new ArgumentException("A valid Order ID must be provided to retrieve disputes.");
				}
				var list = await _repository.GetByOrderIdAsync(orderId);

				if (list == null)
				{
					throw new KeyNotFoundException($"No dispute records found for Order ID: {orderId}");
				}

				return list.Select(Map).ToList();
		}

		public async Task<IEnumerable<DisputeViewDto>> GetByCustomerAsync(Guid customerId)
		{
			// No extra logic needed here since the Repository 
			// handles the mapping and the filtering.
			return await _repository.GetByCustomerAsync(customerId);
		}

		public async Task<IEnumerable<DisputeViewDto>> GetBySellerAsync(Guid sellerId)
		{
			// Logic to fetch disputes belonging to products owned by this seller
			return await _repository.GetBySellerAsync(sellerId);
		}

		public async Task RespondAsync(Guid disputeId, string response)
		{
				if (disputeId == Guid.Empty)
				{
					throw new ArgumentException("A valid Dispute ID must be provided.");
				}

				if (string.IsNullOrWhiteSpace(response))
				{
					throw new ArgumentException("Response text cannot be empty.");
				}

				var entity = await _repository.GetByIdAsync(disputeId)
					?? throw new KeyNotFoundException("Dispute not found");

				if (entity.Status != DisputeStatus.Open)
					throw new Exception("Only open disputes can be responded");

				entity.Response = response;
				entity.Status = DisputeStatus.Responded;

				await _repository.UpdateAsync(entity);
		}

		public async Task ResolveAsync(Guid disputeId, string resolutionNote, string resolutionType, Guid resolvedBy)
		{
			// 1. Fetch Dispute with all required inclusions (OrderItem, ReturnRequests, Product)
			var dispute = await _repository.GetByIdAsync(disputeId)
				?? throw new KeyNotFoundException("Dispute record not found");

			if (!Enum.TryParse<ResolutionType>(resolutionType, true, out var parsedType))
				throw new Exception($"Invalid Resolution Type: {resolutionType}");

			// 2. Set Resolution Metadata
			dispute.ResolutionNote = resolutionNote;
			dispute.ResolutionType = parsedType;
			dispute.ResolvedBy = resolvedBy;
			dispute.ResolvedDate = DateTime.UtcNow;

			// Default status for resolution
			dispute.Status = DisputeStatus.Resolved;

			// 3. EXECUTION LOGIC
			switch (parsedType)
			{
				case ResolutionType.Refund:

					if (dispute.RaisedBy == "Seller") // Or use your specific Role/Enum string
					{
						break;
					}
					// Find the most recent ReturnRequest linked to this OrderItem
					var returnRequest = dispute.OrderItem.ReturnRequests
						.OrderByDescending(r => r.RequestedDate)
						.FirstOrDefault();

					if (returnRequest == null)
						throw new Exception("Refund failed: A Return Request must be initiated before resolving as a Refund.");

					// VALIDATION: Ensure the return is for the whole quantity (Your Rule)
					if (returnRequest.Quantity != (dispute.OrderItem.Quantity ?? 0))
						throw new Exception("Refund failed: Return quantity does not match the full Order Item quantity.");

					// BRIDGE: Force 'Received' status so RefundService doesn't block the process
					if (returnRequest.Status != ReturnStatus.Received)
					{
						returnRequest.Status = ReturnStatus.Approved;
						await _returnRepository.UpdateAsync(returnRequest);
						// No need to call SaveChangesAsync here if your UpdateAsync handles it or if you use a Transaction
					}

					// Trigger Refund Service (This handles the creation of the Refund record)
					await _refundService.CreateAsync(new CreateRefundDto
					{
						ReturnId = returnRequest.ReturnId
					});

					// Since the money is initiated, we can archive this case immediately
					dispute.Status = DisputeStatus.Closed;
					break;

				case ResolutionType.Replacement:
					// 1. Get the Inventory record for the specific Product and Seller
					var inventory = await _inventoryService.GetByProductAndSellerAsync(
						dispute.OrderItem.ProductId,
						dispute.OrderItem.Product.SellerId);

					// 2. Adjust Stock: Deduct the full quantity for the replacement shipment
					// Delta is negative because stock is leaving the warehouse
					int deductionQuantity = dispute.OrderItem.Quantity ?? 1;

					await _inventoryService.AdjustStockAsync(inventory.InventoryId, new StockAdjustmentRequest
					{
						DeltaQuantity = -deductionQuantity
					});

					// Note: We keep status as 'Resolved' because a new shipment usually needs tracking 
					// before the MarketOps agent manually calls the /close endpoint.
					break;

				case ResolutionType.Reject:
					// If the claim is rejected, no money or stock moves. Archive the case.
					dispute.Status = DisputeStatus.Closed;
					break;
			}

			// 4. Update the Dispute record in the database
			await _repository.UpdateAsync(dispute);
		}

		public async Task CloseAsync(Guid disputeId)
		{
				if (disputeId == Guid.Empty)
				{
					throw new ArgumentException("A valid Dispute ID must be provided.");
				}

				var entity = await _repository.GetByIdAsync(disputeId)
					?? throw new KeyNotFoundException("Dispute not found");

				//if (entity.Status != DisputeStatus.Resolved)
				//	throw new Exception("Only resolved disputes can be closed");

				entity.Status = DisputeStatus.Closed;

				await _repository.UpdateAsync(entity);
			
		}

		public async Task<List<DisputeViewDto>> GetAllAsync()
		{
			var entities = await _repository.GetAllAsync();
			return entities.Select(MapToViewDto).ToList();
		}

		private static DisputeViewDto MapToViewDto(Dispute d)
		{
			// Accessing Quantity from the OrderItem navigation property
			int boughtQuantity = d.OrderItem?.Quantity ?? 0;
			string productName = d.OrderItem?.Product?.Name ?? "Unknown Product";

			return new DisputeViewDto
			{
				DisputeId = d.DisputeId,
				OrderItemId = d.OrderItemId,
				CustomerName = d.OrderItem?.Order?.Customer?.Name ?? "Unknown Customer",
				ProductName = productName,
				Quantity = boughtQuantity, // <--- ADD THIS
				RaisedBy = d.RaisedBy ?? "System",
				Issue = d.Issue ?? "N/A",
				Status = d.Status?.ToString() ?? "Open",
				ResolutionType = d.ResolutionType.ToString(),
				ResolutionNote=d.ResolutionNote,
				Response = d.Response,
				ProofImagePath = d.ProofImagePath,
				OrderDate = d.OrderItem?.Order?.OrderDate ?? DateTime.MinValue,
				
				ResolvedByInfo = (d.ResolvedBy != null && d.ResolvedBy != Guid.Empty)
					? $"OPS_{d.ResolvedByNavigation?.Name ?? "ADMIN"}_{d.ResolvedBy.ToString().Substring(0, 8).ToUpper()}"
					: null
			};
		}
		private static DisputeResponseDto Map(Dispute d)
		{
			return new DisputeResponseDto
			{
				DisputeId = d.DisputeId,
				OrderItemId = d.OrderItemId,
				Issue = d.Issue,
				Response = d.Response,
				ResolutionNote = d.ResolutionNote,
				ResolutionType = d.ResolutionType,
				Status = d.Status.ToString(),
				ResolvedDate = d.ResolvedDate
			};
		}
	}
}