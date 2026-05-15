using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Interfaces.Auth_Interfaces
{
	public interface IEmailService
	{
		Task SendEmailAsync(string toEmail, string subject, string body);
	}
}
