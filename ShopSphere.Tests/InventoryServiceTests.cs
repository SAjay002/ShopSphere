using Moq;
using Xunit;
using FluentAssertions;
using AutoMapper;
using ShopSphere.Application.Services.InventoryService;
using ShopSphere.Application.Interfaces.InventoryInterfaces;
using ShopSphere.Application.DTO.InventoryDTO;
using ShopSphere.Domain.Entities;

namespace ShopSphere.UnitTests.Services;

public class InventoryServiceTests
{
	private readonly Mock<IInventoryRepository> _repoMock;
	private readonly Mock<IMapper> _mapperMock;
	private readonly InventoryService _service;

	public InventoryServiceTests()
	{
		_repoMock = new Mock<IInventoryRepository>();
		_mapperMock = new Mock<IMapper>();
		_service = new InventoryService(_repoMock.Object, _mapperMock.Object);
	}

	[Fact]
	public async Task AdjustStockAsync_ShouldIncreaseQuantity_WhenDeltaIsPositive()
	{
		// Arrange
		var invId = Guid.NewGuid();
		var existing = new Inventory { InventoryId = invId, AvailableQuantity = 10 };
		var request = new StockAdjustmentRequest { DeltaQuantity = 5 };

		_repoMock.Setup(r => r.GetByIdAsync(invId)).ReturnsAsync(existing);

		// Act
		await _service.AdjustStockAsync(invId, request);

		// Assert
		existing.AvailableQuantity.Should().Be(15);
		_repoMock.Verify(r => r.UpdateAsync(existing), Times.Once);
		_repoMock.Verify(r => r.SaveChangesAsync(), Times.Once);
	}

	[Fact]
	public async Task AdjustStockAsync_ShouldThrowException_WhenResultIsNegative()
	{
		// Arrange
		var invId = Guid.NewGuid();
		var existing = new Inventory { InventoryId = invId, AvailableQuantity = 5 };
		var request = new StockAdjustmentRequest { DeltaQuantity = -10 };

		_repoMock.Setup(r => r.GetByIdAsync(invId)).ReturnsAsync(existing);

		// Act & Assert
		await Assert.ThrowsAsync<InvalidOperationException>(() =>
			_service.AdjustStockAsync(invId, request));
	}
}