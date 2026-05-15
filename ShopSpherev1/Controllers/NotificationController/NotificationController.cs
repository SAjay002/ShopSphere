using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ShopSphere.Application.Interfaces;

namespace ShopSphere.WebAPI.Controllers
{
	[ApiController]

	[Route("ShopSphere/notifications")]

	public class NotificationController : ControllerBase

	{

		private readonly INotificationService _service;

		public NotificationController(INotificationService service)

		{

			_service = service;

		}


		//[Authorize]
		[HttpGet]
		public async Task<IActionResult> GetMyNotifications()

		{

			var userId = Guid.Parse(User.FindFirst("UserId").Value);

			var result = await _service.GetMyNotificationsAsync(userId);

			return Ok(result);

		}


		//[Authorize]
		[HttpPut("{id}/read")]
		public async Task<IActionResult> MarkAsRead(Guid id)

		{

			await _service.MarkAsReadAsync(id);

			return Ok();

		}
	}
}