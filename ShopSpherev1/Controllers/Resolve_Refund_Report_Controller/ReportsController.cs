using Hangfire;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;
using ShopSphere.Application.Services.Resolve_Refund_Report_Service;
using ShopSphere.Application.DTO.Resolve_Refund_Report_Dto;
//using ShopSphere.Application.Services.ProjectServices;

namespace ShopSphere.WebAPI.Controllers.ProjectController
{
	[ApiController]
	[Route("ShopSphere/reports")]
	public class ReportsController : ControllerBase
	{
		private readonly IReportService _service;

		public ReportsController(IReportService service)
		{
			_service = service;
		}
		[Authorize(Roles = "MarketOps,Admin")]
		[HttpGet("seller-performance")]
		public async Task<IActionResult> SellerPerformance([FromQuery] DateRangeRequestDto request)
		{
			if (!ModelState.IsValid)
			{
				return BadRequest(ModelState);
			}
			return Ok(await _service.GetSellerPerformanceAsync(request.From, request.To));
		}

		[Authorize(Roles = "MarketOps,Admin")]
		[HttpGet("category-performance")]
		public async Task<IActionResult> CategoryPerformance([FromQuery] DateRangeRequestDto request, Guid? sellerId)
		{
			if (!ModelState.IsValid)
			{
				return BadRequest(ModelState);
			}
			return Ok(await _service.GetCategoryPerformanceAsync(request.From, request.To, sellerId));
		}

		//[Authorize(Roles = "MarketOps,Admin")]
		//[HttpGet("returns-summary")]
		//public async Task<IActionResult> ReturnsSummary([FromQuery] DateRangeRequestDto request)
		//{
		//	if (!ModelState.IsValid)
		//	{
		//		return BadRequest(ModelState);
		//	}
		//	return Ok(await _service.GetReturnsSummaryAsync(request.From, request.To));
		//}

		//checked -----

		[HttpGet("summary")]
		public async Task<IActionResult> GetSummary( [FromQuery] DateTime from,[FromQuery] DateTime to)
		{
			var result = await _service.GetDashboardSummaryAsync(from, to);
			return Ok(result);
		}

		//checked ---------
		[Authorize(Roles = "MarketOps,Admin")]
		[HttpGet("sla-report")]
		public async Task<IActionResult> GetSlaReport([FromQuery] DateRangeRequestDto request)
		{
			if (!ModelState.IsValid)
				return BadRequest(ModelState);

			var result = await _service.GetSlaReportAsync(
				request.From,
				request.To
			);

			return Ok(result);
		}


		[Authorize(Roles = "MarketOps,Admin")]
		[HttpGet("gmv-trend")]
		public async Task<IActionResult> GmvTrend([FromQuery] DateRangeRequestDto request)
		{
			if (!ModelState.IsValid)
			{
				return BadRequest(ModelState);
			}
			return Ok(await _service.GetGmvTrendAsync(request.From, request.To));
		}

		[Authorize(Roles = "MarketOps,Seller,Admin")]
		[HttpGet("seller/{sellerId}")]
		public async Task<IActionResult> SellerReport(Guid sellerId, [FromQuery] DateRangeRequestDto request)
		{
			if (!ModelState.IsValid)
			{
				return BadRequest(ModelState);
			}
			return Ok(await _service.GetSellerReportAsync(sellerId, request.From, request.To));
		}

		[Authorize(Roles = "MarketOps,Seller,Admin")]
		[HttpGet("seller/reportdata/{sellerId}")]
		public async Task<IActionResult> GetBySeller(Guid sellerId)
		{
			var results = await _service.GetReportsBySellerIdAsync(sellerId);
			return (results != null && results.Any()) ? Ok(results) : NotFound("No reports found for this seller.");
		}

		[HttpGet("sla-details")]
		public async Task<IActionResult> GetSlaDetails([FromQuery] DateTime from, [FromQuery] DateTime to)
		{
			try
			{
				var result = await _service.GetSlaDetailsAsync(from, to);
				return Ok(result);
			}
			catch (Exception ex)
			{
				return BadRequest(ex.Message);
			}
		}

		[HttpGet("{sellerId}")]
		public async Task<IActionResult> GetDashboard(Guid sellerId, [FromQuery] DateRangeRequestDto range)
		{
			if (!ModelState.IsValid) return BadRequest(ModelState);
			var data = await _service.GetDashboardDataAsync(sellerId, range);
			return Ok(data);
		}
	}
}
