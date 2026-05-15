using ShopSphere.Application.DTO;
using ShopSphere.Application.DTO.OrderDTO;
using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.OrderInterfaces
{
    public interface IOrderService
    {
        Task<OrderResponseDto> PlaceOrderAsync(Guid userId);
		Task UpdatePaymentStatusAsync(Guid orderId, string paymentStatus);
        Task<OrderResponseDto> GetOrderByIdAsync(Guid orderId);
		
		Task<List<OrderDetailsResponseDto>> GetOrdersByUserIdAsync(Guid userId);
		Task<List<OrderResponseDto>> GetAllOrdersAsync();
		Task<List<PaymentDetailsDto>> GetAllPaymentsAsync();

	}
}
