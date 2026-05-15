using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using ShopSphere.Application.Interfaces.Common;

namespace ShopSphere.Infrastructure.Services.ProductServices
{
	public class ImageService : IImageService
	{
		private readonly string _azureConnectionString;
		private readonly string _containerName = "product-images";

		// Added these for the local fallback
		private readonly IWebHostEnvironment _environment;
		private readonly IHttpContextAccessor _httpContextAccessor;
		private readonly ILogger<ImageService> _logger;
		private const string LocalFolderName = "uploads/products";

		private const long MaxFileSize = 5 * 1024 * 1024; // 5MB
		private static readonly string[] AllowedContentTypes = { "image/png", "image/jpeg", "image/jpg", "image/avif" };

		public ImageService(
			IConfiguration configuration,
			IWebHostEnvironment environment,
			IHttpContextAccessor httpContextAccessor,
			ILogger<ImageService> logger)
		{
			_azureConnectionString = configuration.GetConnectionString("AzureBlobStorage") ?? string.Empty;
			_environment = environment;
			_httpContextAccessor = httpContextAccessor;
			_logger = logger;
		}

		public async Task<string> UploadImageAsync(IFormFile file)
		{
			// 1. Validation Guards
			if (file == null || file.Length == 0) throw new ArgumentException("File is required");
			if (file.Length > MaxFileSize) throw new ArgumentException("Image size must be less than 5MB");
			if (!AllowedContentTypes.Contains(file.ContentType.ToLower()))
				throw new ArgumentException("Only PNG, JPEG, JPG and AVIF images are allowed");

			// 2. Generate a single Unique Filename to be used by either method
			var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";

			// 3. TRY AZURE FIRST (Plan A)
			try
			{
				if (!string.IsNullOrEmpty(_azureConnectionString))
				{
					var blobServiceClient = new BlobServiceClient(_azureConnectionString);
					var containerClient = blobServiceClient.GetBlobContainerClient(_containerName);
					await containerClient.CreateIfNotExistsAsync(PublicAccessType.Blob);

					var blobClient = containerClient.GetBlobClient(fileName);
					var blobHttpHeader = new BlobHttpHeaders { ContentType = file.ContentType };

					using (var stream = file.OpenReadStream())
					{
						await blobClient.UploadAsync(stream, new BlobUploadOptions { HttpHeaders = blobHttpHeader });
					}

					_logger.LogInformation("Success: Image uploaded to Azure.");
					return blobClient.Uri.ToString(); // Returns the Azure URL
				}
			}
			catch (Exception ex)
			{
				// If Azure fails, we log it, but WE DO NOT THROW! We move to Plan B.
				_logger.LogWarning(ex, "Azure upload failed! Falling back to Local Storage...");
			}

			// 4. FALLBACK: LOCAL STORAGE (Plan B)

			// Ensure wwwroot exists (sometimes it doesn't in new projects)
			var webRoot = _environment.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
			var uploadsPath = Path.Combine(webRoot, LocalFolderName);

			if (!Directory.Exists(uploadsPath))
				Directory.CreateDirectory(uploadsPath);

			var filePath = Path.Combine(uploadsPath, fileName);

			// Save to disk
			using (var stream = new FileStream(filePath, FileMode.Create))
			{
				await file.CopyToAsync(stream);
			}

			// Construct the Local URL for the React Frontend
			var request = _httpContextAccessor.HttpContext!.Request;
			var baseUrl = $"{request.Scheme}://{request.Host}{request.PathBase}";

			_logger.LogInformation("Success: Image uploaded to Local Storage.");

			// Returns the Local URL (e.g., https://localhost:7001/uploads/products/123.jpg)
			return $"{baseUrl}/{LocalFolderName}/{fileName}";
		}
	}
}