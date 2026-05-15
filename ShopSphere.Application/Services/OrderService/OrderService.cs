using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.DTO;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.Interfaces.OrderInterfaces;
using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace ShopSphere.Application.Services
{
	public class OrderService : IOrderService
	{
		private readonly IOrderRepository _orderRepository;
		private readonly IPaymentRepository _paymentRepository;
		private readonly IProductRepository _productRepository;
		private readonly INotificationService _notificationService;
		private readonly IShipmentRepository _shipmentRepository;
		private readonly IInventoryRepository _inventoryRepository;
		private readonly ICartRepository _cartRepository;

		public OrderService(
			IOrderRepository orderRepository,
			IPaymentRepository paymentRepository,
			IProductRepository productRepository,
			INotificationService notificationService,
			IShipmentRepository shipmentRepository,
			IInventoryRepository inventoryRepository,
			ICartRepository cartRepository)
		{
			_orderRepository = orderRepository;
			_paymentRepository = paymentRepository;
			_productRepository = productRepository;
			_notificationService = notificationService;
			_shipmentRepository = shipmentRepository;
			_inventoryRepository = inventoryRepository;
			_cartRepository = cartRepository;
		}

		public async Task<OrderResponseDto> PlaceOrderAsync(Guid userId)
		{
			// 1. Basic Validation
			var cart = await _cartRepository.GetCartByUserIdAsync(userId);
			if (cart == null)
			{
				throw new Exception("Cart is empty");
			}

			var orderItems = new List<OrderItem>();

			// We iterate to validate stock and build the order list
			foreach (var item in cart.CartItems)
			{

				var product = await _productRepository.GetProductByIdAsync(item.ProductId);
				if (product == null)
					throw new KeyNotFoundException($"Product with ID {item.ProductId} not found.");


				var inventory = await _inventoryRepository.GetByProductIdAsync(item.ProductId);
				if (inventory == null)
					throw new Exception($"Inventory record not found for product: {product.Name}");

				if (inventory.AvailableQuantity < item.Quantity)
					throw new InvalidOperationException($"Insufficient stock for {product.Name}. Available: {inventory.AvailableQuantity}");


				inventory.AvailableQuantity -= item.Quantity;
				await _inventoryRepository.UpdateAsync(inventory);

				orderItems.Add(new OrderItem
				{
					ProductId = product.ProductId,
					Quantity = item.Quantity,
					UnitPrice = product.Price
				});
			}

			// 3. Create Order Entity
			var order = new Order
			{

				CustomerId = userId,
				OrderDate = DateTime.UtcNow,
				Status = OrderStatus.Pending,
				OrderItems = orderItems,
				TotalAmount = orderItems.Sum(i => i.Quantity * i.UnitPrice)
			};

			try
			{
				// Save Order
				await _orderRepository.AddAsync(order);

				// 4. Initiate Payment Record
				var payment = new PaymentReference
				{
					OrderId = order.OrderId,
					Amount = order.TotalAmount,
					Method = "Manual",
					Status = "Initiated"
				};
				await _paymentRepository.AddAsync(payment);

				//After successful order placement, we can clear the user's cart
				await _cartRepository.ClearCartAsync(userId);

				// 5. Send Notification
				await _notificationService.CreateNotificationAsync(
					userId,
					"Your Order has been placed successfully. Please complete the payment.",
					NotificationCategory.Order,
					NotificationStatus.Unread);

				return new OrderResponseDto
				{
					OrderId = order.OrderId,
					OrderDate = order.OrderDate,
					TotalAmount = order.TotalAmount,
					Status = order.Status.ToString(),
					Items = order.OrderItems.Select(i => new OrderItemDto
					{
						ProductId = i.ProductId,
						Quantity = i.Quantity
					}).ToList()
				};
			}
			catch (Exception ex)
			{

				throw new Exception("An error occurred while finalizing the order. " + ex.Message);
			}
		}

		public async Task UpdatePaymentStatusAsync(Guid orderId, string status)
		{
			if (string.IsNullOrWhiteSpace(status))
				throw new ArgumentException("Status cannot be empty.");

			var payment = await _paymentRepository.GetByOrderIdAsync(orderId);
			if (payment == null)
				throw new KeyNotFoundException($"Payment record for Order {orderId} not found.");

			var order = await _orderRepository.GetByIdAsync(orderId);
			if (order == null)
				throw new KeyNotFoundException($"Order {orderId} not found.");

			// Update Payment
			payment.Status = status;
			await _paymentRepository.UpdateAsync(payment);

			// Update Order Status based on payment
			if (status.Equals("Success"))
			{
				order.Status = OrderStatus.Confirmed;
			}


			await _orderRepository.UpdateAsync(order);
		}

		public async Task<OrderResponseDto> GetOrderByIdAsync(Guid orderId)
		{
			var order = await _orderRepository.GetByIdAsync(orderId);

			if (order == null)
				throw new KeyNotFoundException($"Order {orderId} was not found.");

			return new OrderResponseDto
			{
				OrderId = order.OrderId,
				OrderDate = order.OrderDate,
				TotalAmount = order.TotalAmount,
				Status = order.Status.ToString(),
				Items = order.OrderItems.Select(i => new OrderItemDto
				{
					ProductId = i.ProductId,
					Quantity = i.Quantity
				}).ToList()
			};
		}

		public async Task<List<OrderDetailsResponseDto>> GetOrdersByUserIdAsync(Guid userId)
		{
			var orders = await _orderRepository.GetAll(userId);

			return orders.Select(o => new OrderDetailsResponseDto
			{
				OrderId = o.OrderId,
				OrderDate = o.OrderDate,
				TotalAmount = o.TotalAmount,
				Status = o.Status.ToString(),
				Shipment = o.Shipments.Select(s => new ShipmentDto
				{
					Carrier = s.Carrier,
					TrackingNumber = s.TrackingNumber,
					DispatchDate = s.DispatchDate?.ToString("yyyy-MM-dd"),
					DeliveryDate = s.DeliveryDate?.ToString("yyyy-MM-dd")
				}).FirstOrDefault(),
				Items = o.OrderItems.Select(i => new OrderItemsDto
				{
					OrderItemID = i.OrderItemId,
					ProductId = i.ProductId,
					Quantity = i.Quantity,
					// Accessing the 'Product' property loaded via ThenInclude
					ProductName = i.Product?.Name ?? "Unknown Product",
					UnitPrice = i.Product?.Price ?? 0,
					ImageUrl = i.Product?.ImageUrl
				}).ToList()
			}).ToList();
		}

		public async Task<List<OrderResponseDto>> GetAllOrdersAsync()
		{
			var orders = await _orderRepository.GetAllOrdersAsync();

			return orders.Select(o => new OrderResponseDto
			{
				OrderId = o.OrderId,
				OrderDate = o.OrderDate,
				TotalAmount = o.TotalAmount,
				// .ToString() works, but ensure Status is not null
				Status = o.Status.ToString(),

				// Safety check: if OrderItems is null, return empty list instead of crashing
				Items = o.OrderItems?.Select(i => new OrderItemDto
				{
					ProductId = i.ProductId,
					Quantity = i.Quantity
				}).ToList() ?? new List<OrderItemDto>()
			}).ToList();
		}

		public async Task<List<PaymentDetailsDto>> GetAllPaymentsAsync()
		{
			var payments = await _paymentRepository.GetAllAsync();

			return payments.Select(p => new PaymentDetailsDto
			{
				PaymentRefId = p.PaymentRefId,
				Amount = p.Amount,
				Method = p.Method,
				Status = p.Status,
				OrderId = p.OrderId,
				CustomerName = p.Order?.Customer?.Name ?? "N/A",
				CustomerEmail = p.Order?.Customer?.Email ?? "N/A"
			}).ToList();
		}

		
	} 
	}