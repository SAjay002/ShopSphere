using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.AspNetCore.Http;

namespace ShopSphere.Infrastructure.Services.Auth_Services
{
	public class CookiesService
	{
		public void SetAccessCookie(HttpResponse response, string accessToken, DateTime expiresUtc, bool crossSite = false)
		{
			response.Cookies.Append("AccessToken", accessToken, new CookieOptions
			{
				HttpOnly = true,                               // JS cannot read
				Secure = false,                                 // HTTPS only
				SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Strict,
				Expires = expiresUtc,
				Path = "/"
			});
		}
		public void SetRefreshCookie(HttpResponse response, string refreshToken, DateTime expiresUtc, bool crossSite = false)
		{
			response.Cookies.Append("RefreshToken", refreshToken, new CookieOptions
			{
				HttpOnly = true,                               // JS cannot read
				Secure = false,                                 // HTTPS only
				SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Strict,
				Expires = expiresUtc,
				Path = "/"
			});
		}

		public void SetEmailCookie(HttpResponse response, string email, DateTime expiresUtc, bool crossSite = false, bool httpOnly = true)
		{
			response.Cookies.Append("UserEmail", email, new CookieOptions
			{
				HttpOnly = httpOnly,                           // if true, JS cannot read; set false only if UI needs it
				Secure = true,
				SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Strict,
				Expires = expiresUtc,
				Path = "/"
			});
		}

		public void SetUserIdCookie(HttpResponse response, Guid userId, bool crossSite = false, bool httpOnly = true)
		{
			response.Cookies.Append("UserId", userId.ToString(), new CookieOptions
			{
				HttpOnly = httpOnly,                           // if true, JS cannot read; set false only if UI needs it
				Secure = true,
				SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Strict,
				Path = "/"
			});
		}
		public void ClearCookie(HttpResponse response, string name, bool crossSite = false)
		{
			response.Cookies.Append(name, "", new CookieOptions
			{
				HttpOnly = true,
				Secure = false,
				SameSite = crossSite ? SameSiteMode.None : SameSiteMode.Strict,
				Expires = DateTime.UnixEpoch,
				Path = "/"
			});
		}
	}
}
