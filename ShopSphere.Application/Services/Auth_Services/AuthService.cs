using Microsoft.Extensions.Configuration;
using ShopSphere.Application.DTO.Auth_DTO;
using ShopSphere.Application.Helpers.Auth_Helpers;
using ShopSphere.Application.Interfaces.Auth_Interfaces;
using ShopSphere.Application.Interfaces.SellerInterfaces;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums;
using ShopSphere.Domain.Enums.Seller_StoreEnum;
using System;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text;

namespace ShopSphere.Application.Services.Auth_Services
{
	public class AuthService
	{
		private readonly IUserRepository _userRepository;
		private readonly ISellerRepository _sellerRepository;
		private readonly IEmailService _emailService;
		private readonly IJwtService _jwtService;
		private readonly AuditLogService _auditLogService;
		public AuthService(IUserRepository userRepository, IEmailService emailService, IJwtService jwtService,
			AuditLogService auditLogService,ISellerRepository sellerRepository)
		{
			_userRepository = userRepository;
			_emailService = emailService;
			_jwtService = jwtService;
			_auditLogService = auditLogService;
			_sellerRepository = sellerRepository;
		}

		public async Task<string> RegisterUser(RegisterDto dto)
		{

			var existEmail = await _userRepository.ExistByEmail(dto.Email);
			if (existEmail) return "Email Already Exists";

			var validationError = ValidationHelperService.ValidateRegistration(dto);
			if (validationError != null) return validationError;

			var newUser = new User
			{
				UserId = Guid.NewGuid(),
				Name = dto.Name.ToString(),
				Email = dto.Email.ToString(),
				Role = "Customer".ToString(),
				Phone = dto.Phone.ToString(),
				PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
			};

			await _userRepository.CreateUser(newUser);
			await _userRepository.SaveChangesAsync();

			return null;
		}


		public async Task<LoginDto> LoginUser(SigninDto dto, IConfiguration config)
		{
			var existUser = await _userRepository.ExistByEmail(dto.Email);
			if (!existUser) return null;

			var user = await _userRepository.GetUserByEmail(dto.Email);
			if (user == null) return null;

			if (string.IsNullOrWhiteSpace(user.PasswordHash)) return null;

			if (user.LockoutEndUtc.HasValue && user.LockoutEndUtc > DateTime.UtcNow)
			{
				var unlockTime = user.LockoutEndUtc.Value.ToLocalTime().ToString("HH:mm:ss");
				return new LoginDto
				{
					Message = $"Account locked until {unlockTime}. Please try again later."
				};
			}

			bool isPasswordValid = BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash);
			if (!isPasswordValid)
			{
				user.AccessFailedCount++;

				if (user.AccessFailedCount >= 5)
				{
					user.LockoutEndUtc = DateTime.UtcNow.AddMinutes(30);
					await _auditLogService.LogAction(user.Email, "Account Locked - 5 Failures");
				}
				await _userRepository.SaveChangesAsync();
				return null;
			}

			user.AccessFailedCount = 0;
			user.LockoutEndUtc = null;
			await _userRepository.SaveChangesAsync();

			var token = _jwtService.GenerateToken(user.UserId, user.Name, user.Email, user.Role,user.Address ?? string.Empty,user.IsVerfied,config);
			var accessExpiresAtUtc = DateTime.UtcNow.AddMinutes(1); 

			var (refreshToken, refreshExpiresAtUtc) = await _jwtService.IssueRefreshToken(user);

			return new LoginDto
			{
				UserID = user.UserId,
				Token = token.ToString(),
				Name = user.Name ?? string.Empty,
				Email = user.Email.ToString(),
				Role = user.Role ?? string.Empty,
				ExpiresAtUtc = accessExpiresAtUtc,
				RefreshToken = refreshToken.ToString(),
				RefreshTokenExpiresAtUtc = refreshExpiresAtUtc
			};
		}


		public async Task<LoginDto?> RefreshAccessToken(RefreshTokenDto dto, IConfiguration config)
		{
			if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.RefreshToken))
				return null;

			var user = await _userRepository.GetUserByEmail(dto.Email);
			if (user == null) return null;

			if (user.RefreshTokenHash == null || user.RefreshTokenExpiry == null)
				return null;

			if (user.RefreshTokenExpiry < DateTime.UtcNow)
				return null;
			
			var incomingHash = _jwtService.ComputeSha256(dto.RefreshToken);
			if (!string.Equals(incomingHash, user.RefreshTokenHash, StringComparison.Ordinal))
			{
				Console.WriteLine("HASH MISMATCH DETECTED!");
				return null; 
			}
			Console.WriteLine("user "+user);
			var newAccessToken = _jwtService.GenerateToken(user.UserId, user.Name, user.Email, user.Role,user.Address ?? string.Empty,user.IsVerfied, config);
			var accessExpiresAtUtc = DateTime.UtcNow.AddMinutes(1);

			var (newRefreshToken, newRefreshExpiry) = await _jwtService.IssueRefreshToken(user);
			await _userRepository.SaveChangesAsync();
			return new LoginDto
			{
				UserID = user.UserId,
				Token = newAccessToken.ToString(),
				Name = user.Name ?? string.Empty,
				Email = user.Email.ToString(),
				Role = user.Role ?? string.Empty,
				ExpiresAtUtc = accessExpiresAtUtc,
				RefreshToken = newRefreshToken.ToString(),
				RefreshTokenExpiresAtUtc = newRefreshExpiry
			};
		}

		public async Task RevokeRefreshToken(string email)
		{
			var user = await _userRepository.GetUserByEmail(email);
			if (user == null) return;

			user.RefreshTokenHash = null;
			user.RefreshTokenExpiry = null;
			await _userRepository.SaveChangesAsync();
		}

		public async Task<string> SendOtp(string email)
		{
			var user = await _userRepository.GetUserByEmail(email);
			if (user == null) return "User not found";

			var otp = new Random().Next(100000, 999999).ToString();

			user.OtpCode = otp;
			user.OtpExpiry = DateTime.UtcNow.AddMinutes(5);
			await _userRepository.SaveChangesAsync();

			await _emailService.SendEmailAsync(email, "Your Login OTP", $"Your OTP is: {otp}");

			return null;
		}

		public async Task<string?> VerifyOtp(VerifyOtpDto dto)
		{
			var user = await _userRepository.GetUserByEmail(dto.Email);
			if (user == null) return "User not found";

			if (string.IsNullOrWhiteSpace(user.OtpCode) || user.OtpExpiry == null)
				return "No OTP found. Please request a new OTP.";

			if (user.OtpExpiry < DateTime.UtcNow)
				return "OTP expired. Please request a new OTP.";


			if (!string.Equals(user.OtpCode, dto.Otp, StringComparison.Ordinal))
				return "Invalid OTP.";

			user.OtpCode = null;
			user.OtpExpiry = null;
			user.IsVerfied = true;

			await _userRepository.SaveChangesAsync(); 

			return null; 

		}

		public async Task SendPasswordResetOtp(string email)
		{
			var user = await _userRepository.GetUserByEmail(email);
			if (user == null)
			{
				return;
			}

			var otp = RandomNumberGenerator.GetInt32(100000, 1000000).ToString();

			user.OtpCode = otp;
			user.OtpExpiry = DateTime.UtcNow.AddMinutes(5); 
			await _userRepository.SaveChangesAsync();

			var subject = "Your password reset OTP";
			var body = $@"
                <p>Hello {(string.IsNullOrWhiteSpace(user.Name) ? "there" : user.Name)},</p>
                <p>Your OTP for password reset is: <b>{otp}</b></p>
                <p>This OTP will expire in 5 minutes.</p>
                <p>If you didn’t request this, you can ignore this email.</p>";

			await _emailService.SendEmailAsync(user.Email, subject, body);
		}


		public async Task<string?> ResetPasswordWithOtp(ResetWithOtpDto dto)
		{
			if (string.IsNullOrWhiteSpace(dto.Email) ||
				string.IsNullOrWhiteSpace(dto.Otp) ||
				string.IsNullOrWhiteSpace(dto.NewPassword) ||
				string.IsNullOrWhiteSpace(dto.ConfirmPassword))
			{
				return "Invalid request.";
			}

			if (!string.Equals(dto.NewPassword, dto.ConfirmPassword, StringComparison.Ordinal))
				return "Passwords do not match.";

			var passwordError = ValidateNewPassword(dto.NewPassword);
			if (passwordError != null) return passwordError;

			var user = await _userRepository.GetUserByEmail(dto.Email);
			if (user == null)
				return "Invalid or expired OTP.";

			if (string.IsNullOrWhiteSpace(user.OtpCode) || user.OtpExpiry == null)
				return "No OTP found. Please request a new OTP.";

			if (user.OtpExpiry < DateTime.UtcNow)
				return "OTP expired. Please request a new OTP.";

			if (!string.Equals(user.OtpCode, dto.Otp, StringComparison.Ordinal))
				return "Invalid OTP.";

			user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
			user.OtpCode = null;
			user.OtpExpiry = null;

			await _userRepository.SaveChangesAsync();
			return null;
		}

		public async Task<string?> RequestSellerAccount(RequestToSellerDto dto)
		{
			var user = await _userRepository.GetUserByEmail(dto.Email);

			if(user == null) return "User Not Found";
			
			if (user.Role == "seller") return "User is already a seller";

			user.SellerApprovalStatus = SellerComplianceStatus.Pending.ToString();

			await _auditLogService.LogAction(user.Email, $"Requested Seller Role for store: {dto.StoreName}");

			await _userRepository.SaveChangesAsync();
			return null;
		}

		public async Task<String> UpdateAddress(AddressDto addressDto)
		{
			var user = await _userRepository.GetUserById(addressDto.userId);
			if (user == null) return "User Not Found";

			user.Address = addressDto.address;
			await _userRepository.SaveChangesAsync();

			return null;

		}

		public async Task<String> getSellerId(Guid id)
		{
			var user = await _sellerRepository.GetSellerAsync(id);
			if (user == null) return null;

			return user.SellerId.ToString();
		}
		public async Task<string> AcceptSeller(Guid id)
		{
			var user = await _userRepository.GetUserById(id);
		
			if (user == null) return "User Not Found";

			user.SellerApprovalStatus = SellerComplianceStatus.Approved.ToString();
			user.Role = "Seller";

			await _userRepository.SaveChangesAsync();

			return null;

		}
		private static string? ValidateNewPassword(string password)
		{
			if (password.Length < 8) return "Password must be at least 8 characters.";
			if (!password.Any(char.IsUpper)) return "Password must contain at least one uppercase letter.";
			if (!password.Any(char.IsLower)) return "Password must contain at least one lowercase letter.";
			if (!password.Any(char.IsDigit)) return "Password must contain at least one digit.";
			if (!password.Any(ch => !char.IsLetterOrDigit(ch))) return "Password must contain at least one special character.";
			return null;
		}
	}
}
