using Moq;
using Xunit;
using ShopSphere.Application.Services.Auth_Services;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Application.DTO.Auth_DTO;
using ShopSphere.Domain.Entities;
using Microsoft.Extensions.Configuration;

namespace ShopSphere.Tests
{
	public class AuthServiceTests
	{
		private readonly Mock<IUserRepository> _userRepoMock;
		private readonly Mock<IEmailService> _emailServiceMock;
		private readonly Mock<IJwtService> _jwtServiceMock;
		private readonly AuthService _authService;

		public AuthServiceTests()
		{
			// Initialize Mocks for dependencies
			_userRepoMock = new Mock<IUserRepository>();
			_emailServiceMock = new Mock<IEmailService>();
			_jwtServiceMock = new Mock<IJwtService>();

			// Inject only the required mocks into AuthService
			// Note: If your AuthService still requires AuditLogService in the constructor, 
			// you must pass 'null' or a dummy object to it.
			_authService = new AuthService(
				_userRepoMock.Object,
				_emailServiceMock.Object,
				_jwtServiceMock.Object,
				null); // Passing null as auditLogService is not needed for these tests
		}

		[Fact]
		public async Task RegisterUser_ShouldReturnError_WhenEmailAlreadyExists()
		{
			// Arrange: Setup mock to simulate that the email is already taken
			var dto = new RegisterDto { Email = "ajay@example.com", Name = "Ajay", Password = "Password123!" };
			_userRepoMock.Setup(repo => repo.ExistByEmail(dto.Email)).ReturnsAsync(true);

			// Act
			var result = await _authService.RegisterUser(dto);

			// Assert: Verify that the service returns the correct error message
			Assert.Equal("Email Already Exists", result);
		}

		[Fact]
		public async Task LoginUser_ShouldReturnNull_WhenUserNotFound()
		{
			// Arrange: Setup mock to simulate that no user exists with this email
			var dto = new SigninDto { Email = "notfound@example.com", Password = "anyPassword" };
			_userRepoMock.Setup(repo => repo.ExistByEmail(dto.Email)).ReturnsAsync(false);

			// Act
			var result = await _authService.LoginUser(dto, new Mock<IConfiguration>().Object);

			// Assert: Verify that the result is null for a non-existent user
			Assert.Null(result);
		}
	}
}