using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface
{
	public interface IReportRepository
	{
		IQueryable<Order> GetOrdersQueryable();
		Task<List<Order>> GetOrdersAsync();
		Task<List<ReturnRequest>> GetReturnsAsync();
		Task<List<Refund>> GetRefundsAsync();
		Task SaveReportAsync(MarketplaceReport report);
		IQueryable<OrderItem> GetOrderItemsQueryable();
		Task<MarketplaceReport?> GetReportByIdAsync(Guid reportId);
		Task<List<MarketplaceReport>> GetReportsByScopeAsync(string scope);
		Task<SlaReportDto> GetSlaReportAsync(DateTime from, DateTime to);
		Task<AdminDashboardSummaryDto> GetDashboardSummaryAsync(DateTime from, DateTime to);
		Task<bool> ReportExistsAsync(string scope, DateOnly date);
		// Add to both IReportRepository and IReportService
		Task<List<SlaDetailRowDto>> GetSlaDetailsAsync(DateTime from, DateTime to);
		Task<List<OrderItem>> GetSellerOrderItemsAsync(Guid sellerId, DateTime from, DateTime to);
	}
}
