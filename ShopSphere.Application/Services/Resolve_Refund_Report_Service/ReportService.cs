using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;

namespace ShopSphere.Application.Services.Resolve_Refund_Report_Service
{
	public class ReportService:IReportService
	{
		private readonly IReportRepository _repository;

		public ReportService(IReportRepository repository)
		{
			_repository = repository;
		}

		private async Task SaveReportToDb<T>(string scope, T data, DateTime from, DateTime to)
		{
			var envelope = new
			{
				GeneratedAt = DateTime.UtcNow,
				StartDate = from,
				EndDate = to,
				ReportData = data
			};

			var report = new MarketplaceReport
			{
				ReportId = Guid.NewGuid(),
				Scope = scope,
				Metrics = JsonSerializer.Serialize(envelope),
				GeneratedDate = DateOnly.FromDateTime(DateTime.UtcNow)
			};
			var today = DateOnly.FromDateTime(DateTime.UtcNow);

			var exists = await _repository.ReportExistsAsync(scope, today);

			if (!exists)
			{
				await _repository.SaveReportAsync(report);
			}

		}

		public async Task<List<SellerPerformanceDto>> GetSellerPerformanceAsync(DateTime from, DateTime to)
		{
			if (from > to) throw new ArgumentException("Invalid date range");

			// Start with the queryable
			var query = _repository.GetOrderItemsQueryable()
				.Where(oi => oi.Order.OrderDate >= from && oi.Order.OrderDate <= to);

			var result = await query
				.GroupBy(oi => new
				{
					oi.Product.SellerId,
					oi.Product.Seller.StoreName // Join with the Seller table for the name
				})
				.Select(g => new SellerPerformanceDto
				{
					SellerId = g.Key.SellerId,
					SellerName = g.Key.StoreName ?? "Unknown Seller", // Now this works!

					GMV = g.Where(x => x.Order.Status == OrderStatus.Delivered)
						   .Sum(x => (x.UnitPrice ?? 0) * (x.Quantity ?? 0)),

					OrderCount = g.Select(x => x.OrderId).Distinct().Count(),

					CancellationRate = g.Select(x => x.OrderId).Distinct().Count() == 0 ? 0 :
						g.Count(x => x.Order.Status == OrderStatus.Cancelled ||
									 x.Order.Status == OrderStatus.CancelledByCustomer ||
									 x.Order.Status == OrderStatus.CancelledBySeller ||
									 x.Order.Status == OrderStatus.CancelledByOps)
						* 100.0 / g.Select(x => x.OrderId).Distinct().Count(),

					ReturnRate = g.Select(x => x.OrderId).Distinct().Count() == 0 ? 0 :
						g.Count(x => x.ReturnRequests.Any())
						* 100.0 / g.Select(x => x.OrderId).Distinct().Count()
				})
				.ToListAsync();

			await SaveReportToDb("seller-performance", result, from, to);
			return result;
		}

		// 2. Category Performance (With Seller Filter)
		public async Task<List<CategoryPerformanceDto>> GetCategoryPerformanceAsync(DateTime from, DateTime to, Guid? sellerId)
		{
			
				if (from > to)
				{
					throw new ArgumentException("The start date ('from') cannot be later than the end date ('to').");
				}

				var query = _repository.GetOrderItemsQueryable()
					.Where(oi => oi.Order.OrderDate >= from && oi.Order.OrderDate <= to);

				if (sellerId.HasValue)
				{
					query = query.Where(oi => oi.Product.SellerId == sellerId.Value);
				}

				var result = await query
					.GroupBy(oi => new { oi.Product.CategoryId, oi.Product.Category.Name })
					.Select(g => new CategoryPerformanceDto
					{
						CategoryId = g.Key.CategoryId,
						CategoryName = g.Key.Name ?? "Unknown",
						GMV = g.Sum(x => (x.UnitPrice ?? 0) * (x.Quantity ?? 0)),
						OrderCount = g.Select(x => x.OrderId).Distinct().Count()
					})
					.ToListAsync();

				await SaveReportToDb("category-performance", result, from, to);

				return result;
			
		}

		// 3. Returns Summary
		public async Task<ReturnsSummaryDto> GetReturnsSummaryAsync(DateTime from, DateTime to)
		{
			if (from > to)
				throw new ArgumentException("Invalid date range");

			var returns = await _repository.GetOrderItemsQueryable()
				.Where(oi => oi.Order.OrderDate >= from && oi.Order.OrderDate <= to)
				.SelectMany(oi => oi.ReturnRequests)
				.ToListAsync();

			var result = new ReturnsSummaryDto
			{
				TotalReturns = returns.Count,

				TotalRefundAmount = returns
					.SelectMany(r => r.Refunds)
					.Where(f => f.Status == RefundStatus.Completed)
					.Sum(f => f.Amount ?? 0)
			};

			await SaveReportToDb("return-summary", result, from, to);

			return result;
		}

		// 4. Cancellation Metrics
		public async Task<CancellationMetricsDto> GetCancellationMetricsAsync(DateTime from, DateTime to)
		{
			if (from > to)
				throw new ArgumentException("Invalid date range");

			var orders = await _repository.GetOrdersQueryable()
				.Where(o => o.OrderDate >= from && o.OrderDate <= to)
				.ToListAsync();

			var total = orders.Count;

			var cancelled = orders.Count(o =>
				o.Status == OrderStatus.Cancelled ||
				o.Status == OrderStatus.CancelledByCustomer ||
				o.Status == OrderStatus.CancelledBySeller ||
				o.Status == OrderStatus.CancelledByOps);

			var result = new CancellationMetricsDto
			{
				TotalCancelledOrders = cancelled,
				CancellationRate = total == 0 ? 0 :
					Math.Round((double)cancelled / total * 100, 2)
			};

			await SaveReportToDb("cancellation-metrics", result, from, to);

			return result;
		}
		public async Task<SlaReportDto> GetSlaReportAsync(DateTime from, DateTime to)
		{
			if (from > to)
				throw new ArgumentException("Invalid date range");

			var result = await _repository.GetSlaReportAsync(from, to);

			await SaveReportToDb("sla-report", result, from, to);

			return result;
		}

		// 6. GMV Trend
		public async Task<List<GmvTrendDto>> GetGmvTrendAsync(DateTime from, DateTime to)
		{
			if (from > to)
				throw new ArgumentException("Invalid date range");

			var result = await _repository.GetOrderItemsQueryable()
				.Where(oi => oi.Order.OrderDate >= from && oi.Order.OrderDate <= to)
				.GroupBy(oi => oi.Order.OrderDate.Value.Date)
				.Select(g => new GmvTrendDto
				{
					Date = g.Key,
					GMV = g.Sum(x => (x.UnitPrice ?? 0) * (x.Quantity ?? 0))
				})
				.OrderBy(x => x.Date)
				.ToListAsync();

			await SaveReportToDb("gmv_trends", result, from, to);

			return result;
		}

		// 7. Seller Specific Report
		public async Task<SellerPerformanceDto> GetSellerReportAsync(Guid sellerId, DateTime from, DateTime to)
		{
			if (sellerId == Guid.Empty)
				throw new ArgumentException("Invalid seller id");

			if (from > to)
				throw new ArgumentException("Invalid date range");

			var query = _repository.GetOrderItemsQueryable()
				.Where(oi =>
					oi.Product.SellerId == sellerId &&
					oi.Order.OrderDate >= from &&
					oi.Order.OrderDate <= to);

			var orderCount = await query
				.Select(x => x.OrderId)
				.Distinct()
				.CountAsync();

			var gmv = await query
				.SumAsync(x => (x.UnitPrice ?? 0) * (x.Quantity ?? 0));

			var result = new SellerPerformanceDto
			{
				SellerId = sellerId,
				GMV = gmv,
				OrderCount = orderCount
			};

			await SaveReportToDb($"seller_{sellerId}", result, from, to);

			return result;
		}
		public async Task<List<object>> GetReportsBySellerIdAsync(Guid sellerId)
		{
			if (sellerId == Guid.Empty)
			{
				throw new ArgumentException("A valid Seller ID must be provided to retrieve reports.");
			}

			string scope = $"seller_{sellerId}";
			var reports = await _repository.GetReportsByScopeAsync(scope);

			var result = reports
				.Select(r => JsonSerializer.Deserialize<object>(r.Metrics ?? "{}")!)
				.ToList();

			return result;
		}

		public async Task<AdminDashboardSummaryDto> GetDashboardSummaryAsync(DateTime from, DateTime to)
		{
			if (from > to)
				throw new ArgumentException("Invalid date range");

			return await _repository.GetDashboardSummaryAsync(from, to);
		}


		public async Task GenerateDailyReportsAsync()
		{
			var to = DateTime.UtcNow.Date;
			var from = to.AddDays(-30);

			await GetSellerPerformanceAsync(from, to);
			await GetCategoryPerformanceAsync(from, to, null);
			await GetReturnsSummaryAsync(from, to);
			await GetCancellationMetricsAsync(from, to);
			await GetSlaReportAsync(from, to);
			await GetGmvTrendAsync(from, to);
		}

		public async Task<List<SlaDetailRowDto>> GetSlaDetailsAsync(DateTime from, DateTime to)
		{
			if (from > to) throw new ArgumentException("Invalid date range");

			var result = await _repository.GetSlaDetailsAsync(from, to);

			// Optional: Save to DB for historical tracking
			await SaveReportToDb("sla-details-detailed", result, from, to);

			return result;
		}


		public async Task<SellerDashboardResponseDto> GetDashboardDataAsync(Guid sellerId, DateRangeRequestDto range)
		{
			// The repository already filters by: oi.Product.SellerId == sellerId
			var sellerItems = await _repository.GetSellerOrderItemsAsync(sellerId, range.From, range.To);

			if (sellerItems == null || !sellerItems.Any())
			{
				return new SellerDashboardResponseDto
				{
					Kpis = new SellerKpiDto { TotalSales = "₹ 0", TotalOrders = 0, ReturnRate = "0%", CancellationRate = "0%" }
				};
			}

			// --- 1. Total Sales (Specific to this Seller's items) ---
			var totalSales = sellerItems.Sum(i => (i.Quantity ?? 0) * (i.UnitPrice ?? 0));

			// --- 2. Total Item Count (The total units sold by this seller) ---
			// We count the number of OrderItem entries because each row represents a seller's product sale
			var totalSellerItemsSold = sellerItems.Count();

			// --- 3. Seller-Specific Cancellation Logic ---
			// We only count the items belonging to this seller that were cancelled
			var cancelledItemsCount = sellerItems
				.Count(i => i.Order.Status == OrderStatus.Cancelled ||
							i.Order.Status == OrderStatus.CancelledByCustomer ||
							i.Order.Status == OrderStatus.CancelledBySeller ||
							i.Order.Status == OrderStatus.CancelledByOps);

			// --- 4. Seller-Specific Return Logic ---
			// We check ReturnRequests linked specifically to this seller's OrderItems
			var returnedItemsCount = sellerItems
				.Count(i => i.ReturnRequests != null && i.ReturnRequests.Any());

			// --- 5. KPI Percentage Calculations (Based on Items, not Orders) ---
			string cancellationRate = totalSellerItemsSold > 0
				? $"{(double)cancelledItemsCount / totalSellerItemsSold * 100:N1}%"
				: "0%";

			string returnRate = totalSellerItemsSold > 0
				? $"{(double)returnedItemsCount / totalSellerItemsSold * 100:N1}%"
				: "0%";

			// --- 6. Sales Trend (Summing only this seller's revenue per day) ---
			var trend = sellerItems
				.Where(i => i.Order?.OrderDate.HasValue == true)
				.GroupBy(i => i.Order.OrderDate.Value.Date)
				.Select(g => new SalesTrendDto
				{
					Date = g.Key,
					Amount = g.Sum(x => (decimal)((x.Quantity ?? 0) * (x.UnitPrice ?? 0)))
				})
				.OrderBy(x => x.Date)
				.ToList();

			// --- 7. Category Sales ---
			var catSales = sellerItems
				.GroupBy(i => i.Product?.Category?.Name ?? "Uncategorized")
				.Select(g => {
					var catAmount = g.Sum(x => (x.Quantity ?? 0) * (x.UnitPrice ?? 0));
					return new CategorySalesDto
					{
						Label = g.Key,
						Amount = $"₹ {catAmount:N0}",
						Percent = totalSales > 0 ? (double)(catAmount / totalSales * 100) : 0
					};
				}).ToList();

			// --- 8. Recent Items (Returning specific line items) ---
			var recentOrders = sellerItems
				.OrderByDescending(i => i.Order.OrderDate)
				.Take(10) // Limit to 10 for dashboard performance
				.Select(i => new RecentOrderItemDto
				{
					OrderItemId = i.OrderItemId.ToString().Substring(0, 8).ToUpper(),
					OrderId = i.Order.OrderId.ToString().Substring(0, 8).ToUpper(),
					ProductName = i.Product?.Name ?? "Unknown Product",
					Price = (decimal)(i.UnitPrice ?? 0),
					Date = i.Order.OrderDate.GetValueOrDefault(),
					Status = i.Order.Status.ToString()
				}).ToList();

			return new SellerDashboardResponseDto
			{
				Kpis = new SellerKpiDto
				{
					TotalSales = $"₹ {totalSales:N0}",
					TotalOrders = totalSellerItemsSold, // Now represents total items sold by this seller
					CancellationRate = cancellationRate,
					ReturnRate = returnRate
				},
				SalesTrend = trend,
				CategorySales = catSales,
				RecentOrders = recentOrders
			};
		}
	}
}
