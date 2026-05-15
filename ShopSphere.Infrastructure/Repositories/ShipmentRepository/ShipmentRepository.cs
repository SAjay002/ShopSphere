using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.EntityFrameworkCore;
using ShopSphere.Application.Interfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Infrastructure.Data;

namespace ShopSphere.Infrastructure.Repositories
{
	public class ShipmentRepository : IShipmentRepository
	{
		private readonly ShopSphereDbContext _context;

		public ShipmentRepository(ShopSphereDbContext context)
		{
			_context = context;
		}
		public async Task AddAsync(Shipment shipment)
		{
			try
			{
				await _context.Shipments.AddAsync(shipment);
				await _context.SaveChangesAsync();
			}
			catch(DbUpdateException ex)
				{
					// Check ex.InnerException.Message here!
					// It will say something like: "The INSERT statement conflicted with the FOREIGN KEY constraint..."
					throw new Exception(ex.InnerException?.Message ?? ex.Message);
				}
			
			
		}

		public async Task<Shipment> GetByIdAsync(Guid orderId)
		{
			return await _context.Shipments
				.FirstOrDefaultAsync(s => s.OrderId == orderId);
		}
		public async Task UpdateAsync(Shipment shipment)
		{
		    _context.Shipments.Update(shipment);
			await _context.SaveChangesAsync();
		}
	}
}
