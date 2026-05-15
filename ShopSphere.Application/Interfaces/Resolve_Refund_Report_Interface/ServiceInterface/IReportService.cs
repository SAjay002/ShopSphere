using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
using ShopSphere.Application.DTOs.ProjectDTO;

namespace ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface
{
	public interface IReportService
	{
		Task<List<SellerPerformanceDto>> GetSellerPerformanceAsync(DateTime from, DateTime to);
		Task<List<CategoryPerformanceDto>> GetCategoryPerformanceAsync(DateTime from, DateTime to, Guid? sellerId);
		Task<ReturnsSummaryDto> GetReturnsSummaryAsync(DateTime from, DateTime to);
		Task<CancellationMetricsDto> GetCancellationMetricsAsync(DateTime from, DateTime to);
		Task<SlaReportDto> GetSlaReportAsync(DateTime from, DateTime to);
		Task<List<GmvTrendDto>> GetGmvTrendAsync(DateTime from, DateTime to);
		Task<SellerPerformanceDto> GetSellerReportAsync(Guid sellerId, DateTime from, DateTime to);
		Task<List<object>> GetReportsBySellerIdAsync(Guid sellerId);
		//Task GenerateDailyPerformanceJobAsync(); // For daily automation
		Task GenerateDailyReportsAsync();
		Task<AdminDashboardSummaryDto> GetDashboardSummaryAsync(DateTime from, DateTime to);
		// Add to both IReportRepository and IReportService
		Task<List<SlaDetailRowDto>> GetSlaDetailsAsync(DateTime from, DateTime to);
		Task<SellerDashboardResponseDto> GetDashboardDataAsync(Guid sellerId, DateRangeRequestDto range);

	}
}
