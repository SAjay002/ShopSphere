using ShopSphere.Application.DTO.OrderDTO;
using System;
using System.Collections.Generic;
using System.Security.Cryptography.X509Certificates;
using System.Text;

namespace ShopSphere.Application.Interfaces
{
	public interface IShipmentService
	{
		public  Task CreateShipmentAsync(Guid orderId,Guid UserId);
		public Task UpdateShipmentStatusAsync(Guid orderId,StatusUpdateDto dto);
	}
}
