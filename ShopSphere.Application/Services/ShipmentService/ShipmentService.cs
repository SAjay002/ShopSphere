using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Application.Interfaces;
using ShopSphere.Application.Interfaces.OrderInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.Services
{
	public class ShipmentService : IShipmentService
	{
		private readonly IShipmentRepository _shipmentRepository;
		private readonly IOrderRepository _orderRepository;
		private readonly INotificationService _notificationService;
		public ShipmentService(IShipmentRepository shipmentRepository, IOrderRepository orderRepository, INotificationService notificationService)
		{

			_shipmentRepository = shipmentRepository;
			_orderRepository = orderRepository;
			_notificationService = notificationService;
		}

		//Creation of shipment is done when the payment is Success and done by logistics
		public async Task CreateShipmentAsync(Guid orderId, Guid userId)
		{

			var shipment = new Shipment
			{
				OrderId = orderId,
				TrackingNumber = Guid.NewGuid().ToString(),
				Status = OrderStatus.Shipped,
				DeliveryDate = DateOnly.FromDateTime(DateTime.Now),
				DispatchDate = DateOnly.FromDateTime(DateTime.Now),
				Carrier = "Default Carrier",
			};

			await _shipmentRepository.AddAsync(shipment);

			var order = await _orderRepository.GetByIdAsync(orderId);

			order.Status = OrderStatus.Shipped;

			await _orderRepository.UpdateAsync(order);

			await _notificationService.CreateNotificationAsync(
				userId,
				"Your Order has been Shipped successfully",
				NotificationCategory.Shipment,
				NotificationStatus.Read
				)
				;
		}

		//Updation is done by logistics
		public async Task UpdateShipmentStatusAsync(Guid orderId, StatusUpdateDto dto)
		{
			//updating shipment status to delivered.
			var shipment = await _shipmentRepository.GetByIdAsync(orderId);

			if (dto.Status == "Delivered")
			{
				shipment.Status = OrderStatus.Delivered;
				shipment.DeliveryDate = DateOnly.FromDateTime(DateTime.Now);
			}

			await _shipmentRepository.UpdateAsync(shipment);

			//updating order status to delivered.
			var order = await _orderRepository.GetByIdAsync(orderId);

			if (dto.Status == "Delivered")
			{
				order.Status = OrderStatus.Delivered;
			}
			await _orderRepository.UpdateAsync(order);
		}
	}
}