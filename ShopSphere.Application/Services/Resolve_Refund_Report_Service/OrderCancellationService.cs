using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.Services.Resolve_Refund_Report_Service
{
	public class OrderCancellationService : IOrderCancellationService
	{
		private readonly IOrderCancellationRepository _repository;
		private readonly IRefundRepository _refundRepository;
		private readonly IInventoryRepository _inventoryRepository; // Added this

		public OrderCancellationService(
			IOrderCancellationRepository orderRepository,
			IRefundRepository refundRepository,
			IInventoryRepository inventoryRepository)
		{
			_repository = orderRepository;
			_refundRepository = refundRepository;
			_inventoryRepository = inventoryRepository;
		}

		public async Task CancelAsync(Guid orderId, Guid customerId)
		{
			if (orderId == Guid.Empty || customerId == Guid.Empty)
			{
				throw new ArgumentException("Valid Order ID and Customer ID must be provided.");
			}

			var order = await _repository.GetByIdAsync(orderId) ?? throw new KeyNotFoundException("Order not found");

			if (order.CustomerId != customerId) throw new UnauthorizedAccessException("Unauthorized");

			if (order.Status == OrderStatus.Shipped || order.Status == OrderStatus.Delivered)
				throw new InvalidOperationException("Cannot cancel shipped or delivered order");

			if (order.Status.ToString().StartsWith("Cancelled")) throw new InvalidOperationException("Order already cancelled");

			await ExecuteCancellationLogic(order, OrderStatus.Cancelled);
		}

		public async Task SellerCancelAsync(Guid orderId)
		{
			if (orderId == Guid.Empty)
			{
				throw new ArgumentException("A valid Order ID must be provided.");
			}

			var order = await _repository.GetByIdAsync(orderId) ?? throw new KeyNotFoundException("Order not found");

			if (order.Status == OrderStatus.Shipped || order.Status == OrderStatus.Delivered)
				throw new InvalidOperationException("Cannot cancel shipped or delivered order");

			await ExecuteCancellationLogic(order, OrderStatus.Cancelled);
		}

		public async Task OpsCancelAsync(Guid orderId)
		{
			if (orderId == Guid.Empty)
			{
				throw new ArgumentException("A valid Order ID must be provided.");
			}

			var order = await _repository.GetByIdAsync(orderId) ?? throw new KeyNotFoundException("Order not found");

			if (order.Status == OrderStatus.Delivered)
				throw new Exception("Delivered order cannot be cancelled");

			await ExecuteCancellationLogic(order, OrderStatus.Cancelled);
		}

		private async Task ExecuteCancellationLogic(Order order, OrderStatus newStatus)
		{
			const string systemCancelImage = "https://shopsphere9600399818.blob.core.windows.net/product-images/07db9328-4139-4935-bf2b-b4834637a602.jpg";

			// 1. Ensure the OrderItems are loaded. If not, this loop will do nothing.
			if (order.OrderItems == null || !order.OrderItems.Any())
			{
				throw new Exception("No items found in order to cancel.");
			}

			foreach (var item in order.OrderItems)
			{
				if (item.Quantity == 0 || item.Quantity == null) continue;

				// 2. Inventory Management: Restore stock levels
				var inventory = await _inventoryRepository.GetByProductAndSellerForUpdateAsync(
					item.ProductId,
					item.Product.SellerId
				);

				if (inventory != null)
				{
					inventory.AvailableQuantity = (inventory.AvailableQuantity ?? 0) + item.Quantity.Value;
					// Mark as updated - do NOT call SaveChanges inside the loop
					await _inventoryRepository.UpdateAsync(inventory);
				}

				// 3. Create Virtual Return
				var virtualReturn = new ReturnRequest
				{
					ReturnId = Guid.NewGuid(),
					OrderItemId = item.OrderItemId,
					Quantity = item.Quantity.Value,
					Reason = $"Order Cancelled: {newStatus}",
					RequestedDate = DateOnly.FromDateTime(DateTime.UtcNow),
					Status = ReturnStatus.Received,
					ProofImagePath = systemCancelImage
				};
				// This adds it to the Change Tracker
				await _repository.AddReturnRequestAsync(virtualReturn);

				// 4. Create Refund linked to Virtual Return
				var refund = new Refund
				{
					RefundId = Guid.NewGuid(),
					ReturnId = virtualReturn.ReturnId,
					Amount = (item.UnitPrice ?? 0) * item.Quantity.Value,
					Status = RefundStatus.Initiated,
					ProcessedDate = null
				};
				// This adds it to the Change Tracker
				await _refundRepository.AddAsync(refund);
			}

			// 5. Update Order Status
			order.Status = newStatus;
			await _repository.UpdateAsync(order);

			// 6. THE FIX: Explicitly save everything. 
			// If your repos use the same Context, calling it once here pushes ALL tables.
			await _repository.SaveChangesAsync();

			// Optional: If repositories are totally separate, call each:
			// await _refundRepository.SaveChangesAsync();
		}
	}
}