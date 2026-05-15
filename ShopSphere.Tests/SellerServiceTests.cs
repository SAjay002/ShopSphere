using Moq;
using Xunit;
using FluentAssertions;
using AutoMapper;
using ShopSphere.Application.Services.SellerService;
using ShopSphere.Application.Interfaces.SellerInterfaces;
using ShopSphere.Application.Interfaces.StoreInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;
using ShopSphere.Application.DTO.SellerDTO;

namespace ShopSphere.UnitTests.Services;

public class SellerServiceTests
{
	private readonly Mock<ISellerRepository> _sellerRepoMock;
	private readonly Mock<IStoreRepository> _storeRepoMock;
	private readonly Mock<IMapper> _mapperMock;
	private readonly SellerService _service;

	public SellerServiceTests()
	{
		_sellerRepoMock = new Mock<ISellerRepository>();
		_storeRepoMock = new Mock<IStoreRepository>();
		_mapperMock = new Mock<IMapper>();
		_service = new SellerService(_sellerRepoMock.Object, _storeRepoMock.Object, _mapperMock.Object);
	}

	[Fact]
	public async Task CreateAsync_ShouldThrowException_WhenUserNotVerified()
	{
		// Arrange
		var dto = new SellerCreateDTO { UserID = Guid.NewGuid() };
		_sellerRepoMock.Setup(r => r.UserExistsAsync(dto.UserID)).ReturnsAsync(true);
		_sellerRepoMock.Setup(r => r.IsUserVerifiedAsync(dto.UserID)).ReturnsAsync(false);

		// Act & Assert
		await Assert.ThrowsAsync<InvalidOperationException>(() => _service.CreateAsync(dto));
	}

	[Fact]
	public async Task AdminUpdateAsync_ShouldDeactivateStores_WhenSellerIsSuspended()
	{
		// Arrange
		var sellerId = Guid.NewGuid();
		var seller = new Seller { SellerId = sellerId, UserId = Guid.NewGuid() };
		_sellerRepoMock.Setup(r => r.GetByIdAsync(sellerId)).ReturnsAsync(seller);

		// Act
		await _service.AdminUpdateAsync(sellerId, "Test Store", SellerComplianceStatus.Suspended);

		// Assert
		_storeRepoMock.Verify(s => s.DeactivateAllBySellerIdAsync(sellerId), Times.Once);
	}
}