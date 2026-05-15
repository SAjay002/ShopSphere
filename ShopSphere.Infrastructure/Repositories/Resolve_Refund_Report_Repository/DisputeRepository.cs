using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository
{
	public class DisputeRepository : IDisputeRepository
	{
		private readonly ShopSphereDbContext _context;

		public DisputeRepository(ShopSphereDbContext context)
		{
			_context = context;
		}

		public async Task AddAsync(Dispute dispute)
		{
			_context.Disputes.Add(dispute);
			await _context.SaveChangesAsync();
		}

		public async Task<Dispute?> GetByIdAsync(Guid disputeId)
		{
			return await _context.Disputes
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.ReturnRequests)
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Product) // Needed to get SellerId for inventory
				.FirstOrDefaultAsync(d => d.DisputeId == disputeId);
		}

		public async Task<List<Dispute>> GetByOrderIdAsync(Guid orderId)
		{
			return await _context.Disputes
				.Where(d => d.OrderItem!.OrderId == orderId)
				.ToListAsync();
		}

		public async Task<bool> HasActiveDisputeAsync(Guid orderItemId)
		{
			return await _context.Disputes
				.AnyAsync(d => d.OrderItemId == orderItemId &&
							   d.Status != DisputeStatus.Closed);
		}

		public async Task UpdateAsync(Dispute dispute)
		{
			_context.Disputes.Update(dispute);
			await _context.SaveChangesAsync();
		}

		public async Task<IEnumerable<DisputeViewDto>> GetByCustomerAsync(Guid customerId)
		{
			return await _context.Disputes
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Order)
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Product)
				.Where(d => d.OrderItem.Order.CustomerId == customerId)
				.Select(d => new DisputeViewDto
				{
					DisputeId = d.DisputeId,
					OrderItemId = d.OrderItemId,
					Quantity = d.OrderItem.Quantity, // Mapping the missing Quantity

					// Basic Info
					RaisedBy = d.RaisedBy,
					CustomerName = d.OrderItem.Order.Customer.Name ?? "Unknown Customer",
					Issue = d.Issue,
					Status = d.Status.ToString(),
					Response = d.Response,

					// Resolution Details
					ResolutionNote = d.ResolutionNote,
					ResolutionType = d.ResolutionType.ToString(), // Assuming Enum
					ResolvedByInfo = d.Status == DisputeStatus.Resolved
				? d.ResolvedByNavigation.Name
				: "Pending Review",

					// Product & Media
					ProofImagePath = d.ProofImagePath,
					ProductName = d.OrderItem.Product.Name,

					// Dates
					OrderDate = (DateTime)d.OrderItem.Order.OrderDate
				})
				.OrderByDescending(x => x.OrderDate)
				.ToListAsync();
		}

		public async Task<List<Dispute>> GetAllAsync()
		{
			return await _context.Disputes
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Order)
						.ThenInclude(o => o.Customer)
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Product)
				// ADD THIS LINE: This joins the User table for the person who resolved it
				.Include(d => d.ResolvedByNavigation)
				.AsNoTracking()
				.ToListAsync();
		}

		public async Task<IEnumerable<DisputeViewDto>> GetBySellerAsync(Guid sellerId)
		{
			return await _context.Disputes
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Product)
				.Include(d => d.OrderItem)
					.ThenInclude(oi => oi.Order)
				.Where(d => d.OrderItem.Product.SellerId == sellerId && d.RaisedBy == "Seller") // Filter by SellerId
				.Select(d => new DisputeViewDto
				{
					DisputeId = d.DisputeId,
					OrderItemId = d.OrderItemId,
					Quantity = d.OrderItem.Quantity, // Added Quantity

					// Personas
					RaisedBy = d.RaisedBy,
					CustomerName = d.OrderItem.Order.Customer.Name ?? "Valued Customer",

					// Dispute Core
					Issue = d.Issue,
					Status = d.Status.ToString(),
					Response = d.Response,

					// Resolution Data
					ResolutionNote = d.ResolutionNote,
					ResolutionType = d.ResolutionType.ToString(),
					ResolvedByInfo = d.Status == DisputeStatus.Resolved
				? d.ResolvedByNavigation.Name
				: "Awaiting Resolution",

					// Product & Context
					ProofImagePath = d.ProofImagePath,
					ProductName = d.OrderItem.Product.Name,
					OrderDate = (DateTime)d.OrderItem.Order.OrderDate
				})
				.OrderByDescending(x => x.OrderDate)
				.ToListAsync();
		}
	}
}