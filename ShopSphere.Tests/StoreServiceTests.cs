using Moq;
using Xunit;
using FluentAssertions;
using AutoMapper;
using ShopSphere.Application.Services.StoreService;
using ShopSphere.Application.Interfaces.StoreInterfaces;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Domain.Entities;

namespace ShopSphere.UnitTests.Services;

public class StoreServiceTests
{
	private readonly Mock<IStoreRepository> _storeRepoMock;
	private readonly Mock<IMapper> _mapperMock;
	private readonly StoreService _service;

	public StoreServiceTests()
	{
		_storeRepoMock = new Mock<IStoreRepository>();
		_mapperMock = new Mock<IMapper>();
		_service = new StoreService(_storeRepoMock.Object, _mapperMock.Object);
	}

	[Fact]
	public async Task CreateAsync_ShouldThrowException_WhenSellerAlreadyHasStore()
	{
		// Arrange
		var dto = new StoreCreateDTO { SellerID = Guid.NewGuid() };
		_storeRepoMock.Setup(r => r.SellerExistsAsync(dto.SellerID)).ReturnsAsync(true);
		_storeRepoMock.Setup(r => r.SellerHasStoreAsync(dto.SellerID)).ReturnsAsync(true);

		// Act & Assert
		var ex = await Assert.ThrowsAsync<InvalidOperationException>(() => _service.CreateAsync(dto));
		ex.Message.Should().Contain("already has an active store profile");
	}

	[Fact]
	public async Task RateStore_ShouldThrowException_WhenUserHasNotOrderedProduct()
	{
		// Arrange
		var dto = new ProductRatingDTO { UserId = Guid.NewGuid(), ProductId = Guid.NewGuid(), Rating = 5 };
		_storeRepoMock.Setup(r => r.UserExistsAsync(dto.UserId)).ReturnsAsync(true);
		_storeRepoMock.Setup(r => r.HasUserOrderedProductAsync(dto.UserId, dto.ProductId)).ReturnsAsync(false);

		// Act & Assert
		await Assert.ThrowsAsync<InvalidOperationException>(() => _service.RateStoreViaProductAsync(dto));
	}
}