using System;
using System.Collections.Generic;
using System.Text;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Interfaces
{
	public interface IShipmentRepository
	{
		Task AddAsync(Shipment shipment);
		Task<Shipment> GetByIdAsync(Guid orderId);
		Task UpdateAsync(Shipment shipment);
	}
}
