using System.Net;
using Microsoft.EntityFrameworkCore;
using Serilog;
using ShopSphere.Application.Common;

namespace ShopSphere.Middleware;

public class ExceptionHandlingMiddleware
{
	private readonly RequestDelegate _next;

	public ExceptionHandlingMiddleware(RequestDelegate next)
	{
		_next = next;
	}

	public async Task Invoke(HttpContext context)
	{
		try
		{
			await _next(context);
		}
		catch (Exception ex)
		{
			await HandleExceptionAsync(context, ex);
		}
	}

	private async Task HandleExceptionAsync(HttpContext context, Exception ex)
	{
		// Setup Correlation ID for tracking
		var requestId = context.Response.Headers["X-Correlation-Id"].FirstOrDefault()
						?? context.TraceIdentifier;

		// Determine StatusCode and Message based on Exception Type or Message Content
		var (statusCode, message) = ex switch
		{
			// Handle Validation/Binding errors specifically
			Microsoft.AspNetCore.Http.BadHttpRequestException =>
				(400, "The request parameters are invalid or missing."),

			// 400 - Bad Request (Matches direct types OR your custom "Status 400" string)
			ArgumentException or ArgumentNullException =>
				((int)HttpStatusCode.BadRequest, ex.Message),

			Exception e when e.Message.Contains("Status 400") =>
				(400, e.Message.Replace("Status 400 - Bad Request: ", "")),

			// 404 - Not Found (Matches direct types OR your custom "Status 404" string)
			KeyNotFoundException =>
				((int)HttpStatusCode.NotFound, ex.Message),

			InvalidOperationException when ex.Message.Contains("Nullable object must have a value") =>
	(400, "Required dates were not provided in the query string."),


			Exception e when e.Message.Contains("Status 404") =>
				(404, e.Message.Replace("Status 404 - Not Found: ", "")),

			// 409 - Conflict
			DbUpdateConcurrencyException or InvalidOperationException =>
				((int)HttpStatusCode.Conflict, ex.Message),

			DbUpdateException e when e.InnerException != null && e.InnerException.Message.Contains("UNIQUE KEY constraint") =>
				(409, "A product with this SKU already exists. Please enter a unique SKU."),

			// 422 - Unprocessable Entity (Custom Business/State Logic)
			Exception e when e.Message.Contains("Status 422") || 
							 e.Message.Contains("Invalid transition") ||
							 e.Message.Contains("exceeds") ||
							 e.Message.Contains("allowed only for") =>
				(422, e.Message.Replace("Status 422 - Unprocessable Entity: ", "")),

			// 500 - Internal Server Error (The default safety net)
			_ => ((int)HttpStatusCode.InternalServerError, "An unexpected internal server error occurred.")
		};

		// Log the Error with Context (Serilog)
		Log.Error(ex, "Exception at {Path} | RequestId: {RequestId} | Status: {StatusCode}",
			context.Request.Path, requestId, statusCode);

		// Send the Sanitized Response
		context.Response.ContentType = "application/json";
		context.Response.StatusCode = statusCode;

		var response = ApiResponse<object>.FailureResponse(message, null, statusCode);

		await context.Response.WriteAsJsonAsync(new
		{
			Response = response,
			RequestId = requestId
		});
	}
}