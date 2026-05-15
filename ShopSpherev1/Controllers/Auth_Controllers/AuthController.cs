using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using ShopSphere.Application.Common;
using ShopSphere.Application.DTO.Auth_DTO;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Application.Services.Auth_Services;
using ShopSphere.Infrastructure.Services.Auth_Services;
using System.Security.Claims;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace ShopSpherev1.Controllers.Auth_Controllers
{
	[Route("ShopSphere/[controller]")]
	[ApiController]
	public class AuthController : ControllerBase
	{
		private readonly AuthService _authService;
		private readonly CookiesService _cookiesService;
		private readonly AuditLogService _auditLogService;

		public AuthController(AuthService authService, CookiesService cookiesService, AuditLogService auditLogService)
		{
			_authService = authService;
			_cookiesService = cookiesService;
			_auditLogService = auditLogService;
		}

		[HttpGet("whoami")]
		[Authorize] 
		public IActionResult WhoAmI()
		{
			var userData = new
			{

				UserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value,
				Email = User.FindFirst(ClaimTypes.Email)?.Value,
				Name = User.FindFirst(ClaimTypes.Name)?.Value,
				Role = User.FindFirst(ClaimTypes.Role)?.Value,
				TokenExpires = User.FindFirst("exp")?.Value,
				Address = User.FindFirst(ClaimTypes.StreetAddress)?.Value,
				isVerified = User.FindFirst(ClaimTypes.Version)?.Value
			};

			if (userData.UserId == null)
			{
				return Unauthorized(ApiResponse<object>.FailureResponse("User claims not found.", statusCode: 401));
			}

			return Ok(ApiResponse<object>.SuccessResponse(userData, "User profile retrieved successfully.", statusCode: 200));
		}

		[HttpPost("register")]
		[AllowAnonymous]
		public async Task<IActionResult> UserRegister([FromBody] RegisterDto registerDto)
		{
			var result = await _authService.RegisterUser(registerDto);

			if (!string.IsNullOrEmpty(result))
			{
				return BadRequest(ApiResponse<object>.FailureResponse(result));
			}

			return Ok(ApiResponse<object>.SuccessResponse(null, "User registered successfully!", 201));
		}
			
		[HttpPost("login")]
		[EnableRateLimiting("login-policy")]
		[AllowAnonymous]
		public async Task<IActionResult> UserLogin([FromBody] SigninDto signinDto, [FromServices] IConfiguration config)
		{
			if(User.Identity!=null && User.Identity.IsAuthenticated)
			{
				var currentRole = User.FindFirst(ClaimTypes.Role)?.Value;
				var currentEmail = User.FindFirst(ClaimTypes.Email)?.Value;

				return BadRequest(ApiResponse<object>.FailureResponse(
				$"You are already logged in as {currentEmail} ({currentRole}). Please logout before switching accounts.",
			statusCode: 400));
			}
			try
			{
				var result = await _authService.LoginUser(signinDto, config);
				if (result == null)
				{
					return Unauthorized(ApiResponse<object>.FailureResponse("Invalid Email or Password.",statusCode: 401));
				}
				else
				{
					_cookiesService.SetEmailCookie(Response, result.Email,result.RefreshTokenExpiresAtUtc!.Value);
					_cookiesService.SetAccessCookie(Response, result.Token!, result.ExpiresAtUtc!);
					_cookiesService.SetRefreshCookie(Response, result.RefreshToken!, result.RefreshTokenExpiresAtUtc!.Value);

					await _auditLogService.LogAction(signinDto.Email, "User Login");

					return Ok(ApiResponse<object>.SuccessResponse(new { name = result.Name, role = result.Role }, "Login successful", 200));
				}
			}
			catch (Exception ex)
			{
				return StatusCode(403, ApiResponse<object>.FailureResponse("Account has been locked for few mins",statusCode: 403));
			}
		}

		[HttpPost("sendotp")]
		[AllowAnonymous]
		public async Task<IActionResult> RequestOtp([FromQuery] string email, [FromServices] IEmailService emailService)
		{
			var error = await _authService.SendOtp(email);
			if (error != null)
				return BadRequest(ApiResponse<object>.FailureResponse(error, statusCode: 400));
			return Ok(ApiResponse<object>.SuccessResponse(null, "OTP Send successfully.", statusCode: 200));
		}

		[HttpPost("verifyotp")]
		[AllowAnonymous]
		public async Task<IActionResult> VerifyOtp([FromBody] VerifyOtpDto dto)
		{
			var error = await _authService.VerifyOtp(dto);
			if (error != null)
				return BadRequest(ApiResponse<object>.FailureResponse(error,statusCode: 400));

			return Ok(ApiResponse<object>.SuccessResponse(null, "OTP verified successfully.",statusCode: 200));
		}

		[HttpPost("forgot-password/otp")]
		[AllowAnonymous]
		public async Task<IActionResult> SendPasswordResetOtp([FromBody] ForgotPasswordOtpDto dto)
		{
			await _authService.SendPasswordResetOtp(dto.Email);
			return Ok(ApiResponse<object>.SuccessResponse(null, "OTP has been sent.", statusCode: 200));

		}

		[HttpPost("forgot-password/reset-with-otp")]
		[AllowAnonymous]
		public async Task<IActionResult> ResetWithOtp([FromBody] ResetWithOtpDto dto)
		{
			var error = await _authService.ResetPasswordWithOtp(dto);
			if (error != null)
			return BadRequest(ApiResponse<object>.FailureResponse(error, statusCode: 400));
			return Ok(ApiResponse<object>.SuccessResponse(null, "Password has been reset successfully.", statusCode: 200));
		}

		[HttpPost("refresh-token")]
		[AllowAnonymous]
		public async Task<IActionResult> RefreshToken([FromServices] IConfiguration config)
		{
			var refreshToken = Request.Cookies["RefreshToken"];
			var email = Request.Cookies["UserEmail"];
			Console.WriteLine("refreshToken" + " " +email);
			if (string.IsNullOrWhiteSpace(refreshToken) || string.IsNullOrWhiteSpace(email))
				return Unauthorized(ApiResponse<object>.FailureResponse("Session expired.",statusCode: 401));

			var dto = new RefreshTokenDto { Email = email, RefreshToken = refreshToken };
			var result = await _authService.RefreshAccessToken(dto, config);
			Console.WriteLine("result"+result);
			if (result == null)
				return Unauthorized(ApiResponse<object>.FailureResponse("Invalid refresh token.",statusCode: 401));
			else
			{
				_cookiesService.SetEmailCookie(Response, result.Email, result.RefreshTokenExpiresAtUtc!.Value);
				_cookiesService.SetAccessCookie(Response, result.Token!, result.ExpiresAtUtc!);
				_cookiesService.SetRefreshCookie(Response, result.RefreshToken!, result.RefreshTokenExpiresAtUtc!.Value);

				return Ok(ApiResponse<object>.SuccessResponse(new { token = result.Token }, "Token refreshed successfully.", statusCode: 200));
			}
		}

		[HttpPut("updateAddress")]
		[Authorize(Roles = "Customer,Seller")]
		public async Task<IActionResult> updateAddress([FromBody] AddressDto addressDto)
		{
			var result = await _authService.UpdateAddress(addressDto);	

			if(result==null)
			return Ok(ApiResponse<object>.SuccessResponse(null, "Address has been changed successfully.", statusCode: 200));
			return BadRequest(ApiResponse<object>.FailureResponse(result, statusCode: 400));
		}

		[HttpGet("sellerDetails")]
		public async Task<IActionResult> getSellerId([FromQuery] Guid id)
		{
			var result = await _authService.getSellerId(id);

			if (result != null)
			return Ok(ApiResponse<object>.SuccessResponse(result, "Seller Id Taken successfully.", statusCode: 200));
			return BadRequest(ApiResponse<object>.FailureResponse(result, statusCode: 400));
		}
		[HttpPost("logout")]
		[AllowAnonymous]
		public async Task<IActionResult> Logout([FromBody] RevokeTokenDto dto)
		{
			await _authService.RevokeRefreshToken(dto.Email);
			await _auditLogService.LogAction(dto.Email, "User Logout");

			_cookiesService.ClearCookie(Response, "UserEmail");
			_cookiesService.ClearCookie(Response, "AccessToken");
			_cookiesService.ClearCookie(Response, "RefreshToken");

			return Ok(ApiResponse<object>.SuccessResponse(null, "Logged out successfully.", statusCode: 200));
		}
	}
}