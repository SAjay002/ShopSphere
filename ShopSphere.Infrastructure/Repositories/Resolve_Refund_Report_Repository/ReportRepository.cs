using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository
{
	public class ReportRepository:IReportRepository
	{
		private readonly ShopSphereDbContext _context;

		public ReportRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task<List<Order>> GetOrdersAsync()
		{
			return await _context.Orders
				.Include(o => o.OrderItems)
				.ThenInclude(oi => oi.Product)
				.ToListAsync();
		}

		public async Task<List<ReturnRequest>> GetReturnsAsync()
		{
			return await _context.ReturnRequests
				.Include(r => r.Refunds)
				.ToListAsync();
		}


		public IQueryable<Order> GetOrdersQueryable()
		{
			return _context.Orders.AsNoTracking();
		}

		public IQueryable<OrderItem> GetOrderItemsQueryable()
		{
			return _context.OrderItems.AsNoTracking();
		}
		public async Task<List<Refund>> GetRefundsAsync()
		{
			return await _context.Refunds.ToListAsync();
		}
		public async Task SaveReportAsync(MarketplaceReport report)
		{
			await _context.MarketplaceReports.AddAsync(report);
			await _context.SaveChangesAsync();
		}

		// Get a single report by ID
		public async Task<MarketplaceReport?> GetReportByIdAsync(Guid reportId)
		{
			return await _context.MarketplaceReports.FindAsync(reportId);
		}

		// Get reports filtered by the Scope string (e.g., "seller_GUID")
		public async Task<List<MarketplaceReport>> GetReportsByScopeAsync(string scope)
		{
			return await _context.MarketplaceReports
				.Where(r => r.Scope == scope)
				.OrderByDescending(r => r.GeneratedDate)
				.ToListAsync();
		}


		public async Task<AdminDashboardSummaryDto> GetDashboardSummaryAsync(DateTime from, DateTime to)
		{
			var orders = _context.Orders
				.Where(o => o.OrderDate >= from && o.OrderDate <= to);

			var totalOrders = await orders.CountAsync();

			var cancelledOrders = await orders
				.Where(o =>
					o.Status == OrderStatus.Cancelled ||
					o.Status == OrderStatus.CancelledByCustomer ||
					o.Status == OrderStatus.CancelledBySeller ||
					o.Status == OrderStatus.CancelledByOps)
				.CountAsync();

			var totalGMV = await _context.OrderItems
				.Where(oi => oi.Order.OrderDate >= from && oi.Order.OrderDate <= to)
				.SumAsync(oi => (oi.UnitPrice ?? 0) * (oi.Quantity ?? 0));

			var totalReturns = await _context.ReturnRequests
				.Where(r => r.OrderItem.Order.OrderDate >= from && r.OrderItem.Order.OrderDate <= to)
				.CountAsync();

			return new AdminDashboardSummaryDto
			{
				TotalGMV = totalGMV,
				TotalOrders = totalOrders,
				ReturnRate = totalOrders == 0 ? 0 :
					Math.Round((double)totalReturns / totalOrders * 100, 2),

				CancellationRate = totalOrders == 0 ? 0 :
					Math.Round((double)cancelledOrders / totalOrders * 100, 2)
			};
		}


		public async Task<SlaReportDto> GetSlaReportAsync(DateTime from, DateTime to)
		{
			var shipments = await _context.Shipments
				.Where(s =>
					s.Order.OrderDate >= from &&
					s.Order.OrderDate <= to &&
					s.DispatchDate != null &&
					s.DeliveryDate != null)
				.Select(s => new
				{
					Days = (s.DeliveryDate.Value.ToDateTime(TimeOnly.MinValue) -
							s.DispatchDate.Value.ToDateTime(TimeOnly.MinValue)).TotalDays
				})
				.ToListAsync();

			if (!shipments.Any())
			{
				return new SlaReportDto
				{
					AvgDeliveryDays = 0,
					OnTimeDeliveryRate = 0,
					DelayedDeliveryRate = 0
				};
			}

			var avgDelivery = shipments.Average(x => x.Days);

			const int SLA_DAYS = 3;

			var onTime = shipments.Count(x => x.Days <= SLA_DAYS);
			var total = shipments.Count;

			return new SlaReportDto
			{
				AvgDeliveryDays = Math.Round(avgDelivery, 2),
				OnTimeDeliveryRate = Math.Round((double)onTime / total * 100, 2),
				DelayedDeliveryRate = Math.Round((double)(total - onTime) / total * 100, 2)
			};
		}
		public async Task<bool> ReportExistsAsync(string scope, DateOnly date)
		{
			return await _context.MarketplaceReports
				.AnyAsync(r => r.Scope == scope && r.GeneratedDate == date);
		}

		public async Task<List<SlaDetailRowDto>> GetSlaDetailsAsync(DateTime from, DateTime to)
		{
			const int SLA_LIMIT_DAYS = 3;

			return await _context.Shipments
				.Include(s => s.Order)
				.Include(s => s.Order.OrderItems)
					.ThenInclude(oi => oi.Product)
					.ThenInclude(p => p.Seller)
				.Where(s => s.Order.OrderDate >= from && s.Order.OrderDate <= to)
				.Select(s => new SlaDetailRowDto
				{
					OrderId = s.OrderId.ToString(),
					// Taking the first seller associated with the order items
					SellerName = s.Order.OrderItems.Select(oi => oi.Product.Seller.StoreName).FirstOrDefault() ?? "Unknown",
					OrderDate = s.Order.OrderDate ?? DateTime.MinValue,
					ExpectedDate = s.Order.OrderDate.HasValue ? s.Order.OrderDate.Value.AddDays(SLA_LIMIT_DAYS) : null,
					ActualDate = s.DeliveryDate.HasValue ? s.DeliveryDate.Value.ToDateTime(TimeOnly.MinValue) : null,

					// Calculate delay: DeliveryDate - ExpectedDate
					DelayDays = s.DeliveryDate.HasValue && s.Order.OrderDate.HasValue
						? Math.Max(0, (s.DeliveryDate.Value.ToDateTime(TimeOnly.MinValue) - s.Order.OrderDate.Value.AddDays(SLA_LIMIT_DAYS)).TotalDays)
						: 0,

					Status = s.DeliveryDate.HasValue && s.Order.OrderDate.HasValue &&
							 (s.DeliveryDate.Value.ToDateTime(TimeOnly.MinValue) > s.Order.OrderDate.Value.AddDays(SLA_LIMIT_DAYS))
							 ? "Delayed" : "On-Time"
				})
				.ToListAsync();
		}

		public async Task<List<OrderItem>> GetSellerOrderItemsAsync(Guid sellerId, DateTime from, DateTime to)
		{
			var endDate = to.Date.AddDays(1).AddTicks(-1);

			return await _context.OrderItems
				.Include(oi => oi.Order)
				.Include(oi => oi.Product)
					.ThenInclude(p => p.Category)
				.Include(oi => oi.ReturnRequests) // CRITICAL: Added this to fetch returns
				.Where(oi => oi.Product.SellerId == sellerId &&
							 oi.Order.OrderDate >= from.Date &&
							 oi.Order.OrderDate <= endDate)
				.ToListAsync();
		}
	}
}
