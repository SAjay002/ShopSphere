using Microsoft.EntityFrameworkCore;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enum.Resolve_Refund_Report_Enum;
using ShopSphere.Infrastructure.Data;
using ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Xunit;

namespace ShopSphere.Tests
{
	public class OrderCancellationRepositoryTests
	{
		private ShopSphereDbContext GetDatabaseContext()
		{
			var options = new DbContextOptionsBuilder<ShopSphereDbContext>()
				.UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString()) // Unique DB for each test
				.Options;

			var databaseContext = new ShopSphereDbContext(options);
			databaseContext.Database.EnsureCreated();
			return databaseContext;
		}

		[Fact]
		public async Task GetByIdAsync_ShouldReturnOrderWithIncludes_WhenOrderExists()
		{
			// Arrange
			var context = GetDatabaseContext();
			var repository = new OrderCancellationRepository(context);
			var orderId = Guid.NewGuid();

			var order = new Order
			{
				OrderId = orderId,
				Status = OrderStatus.Pending,
				OrderItems = new List<OrderItem>
				{
					new OrderItem { OrderItemId = Guid.NewGuid(), Product = new Product { ProductId = Guid.NewGuid() } }
				},
				Shipments = new List<Shipment>
				{
					new Shipment { ShipmentId = Guid.NewGuid() }
				}
			};

			context.Orders.Add(order);
			await context.SaveChangesAsync();

			// Act
			var result = await repository.GetByIdAsync(orderId);

			// Assert
			Assert.NotNull(result);
			Assert.Equal(orderId, result.OrderId);
			Assert.NotEmpty(result.OrderItems); // Include check
			Assert.NotEmpty(result.Shipments);  // Include check
		}

		[Fact]
		public async Task GetByIdAsync_ShouldReturnNull_WhenOrderDoesNotExist()
		{
			// Arrange
			var context = GetDatabaseContext();
			var repository = new OrderCancellationRepository(context);

			// Act
			var result = await repository.GetByIdAsync(Guid.NewGuid());

			// Assert
			Assert.Null(result);
		}

		[Fact]
		public async Task UpdateAsync_ShouldUpdateOrderStatus()
		{
			// Arrange
			var context = GetDatabaseContext();
			var repository = new OrderCancellationRepository(context);
			var orderId = Guid.NewGuid();
			var order = new Order { OrderId = orderId, Status = OrderStatus.Pending };

			context.Orders.Add(order);
			await context.SaveChangesAsync();

			// Act
			order.Status = OrderStatus.CancelledByCustomer;
			await repository.UpdateAsync(order);

			// Assert
			var updatedOrder = await context.Orders.FindAsync(orderId);
			Assert.Equal(OrderStatus.CancelledByCustomer, updatedOrder.Status);
		}
	}
}