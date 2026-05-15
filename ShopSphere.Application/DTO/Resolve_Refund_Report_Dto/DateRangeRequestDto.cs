using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace ShopSphere.Application.DTO.Resolve_Refund_Report_Dto
{
	public class DateRangeRequestDto
	{
		[Required(ErrorMessage = "The 'From' date is mandatory.")]
		[Range(typeof(DateTime), "1753-01-01", "9999-12-31", ErrorMessage = "Date is out of range")]
		public DateTime From { get; set; } // Added '?'

		[Required(ErrorMessage = "The 'To' date is mandatory.")]
		[Range(typeof(DateTime), "1753-01-01", "9999-12-31", ErrorMessage = "Date is out of range")]
		public DateTime To { get; set; }   // Added '?'
	}
	public class SellerDashboardResponseDto
	{
		public SellerKpiDto Kpis { get; set; } = null!;
		public List<SalesTrendDto> SalesTrend { get; set; } = new();
		public List<CategorySalesDto> CategorySales { get; set; } = new();
		public List<RecentOrderItemDto> RecentOrders { get; set; } = new();
	}

	public class SellerKpiDto
	{
		public string TotalSales { get; set; } = "₹ 0";
		public int TotalOrders { get; set; }
		public string ReturnRate { get; set; } = "0%";
		public string CancellationRate { get; set; } = "0%";
	}

	public class SalesTrendDto
	{
		public DateTime Date { get; set; }  // e.g., "2026-03-15"
		public decimal Amount { get; set; }
	}

	public class CategorySalesDto
	{
		public string Label { get; set; } = null!;
		public string Amount { get; set; } = null!;
		public double Percent { get; set; }

	}


	public class RecentOrderItemDto
	{
		public string OrderItemId { get; set; } = null!; // The specific item
		public string OrderId { get; set; } = null!;      // The parent order
		public string ProductName { get; set; } = null!;
		public decimal Price { get; set; }
		public DateTime Date { get; set; }
		public string Status { get; set; } = null!;
	}
	public record ReturnRequestDto(
		Guid ReturnId,
		string OrderRef,
		string CustomerName,
		decimal Amount,
		string Reason,
		string Status
	);

	public record DisputeDto(
		Guid DisputeId,
		string OrderRef,
		string Issue,
		string RaisedBy,
		string Status
	);

	public record RefundDto(
		Guid RefundId,
		string OrderRef,
		string CustomerName, // Added this so your RefundManager works
		decimal Amount,
		string Status,
		DateOnly? ProcessedDate
	);
}
