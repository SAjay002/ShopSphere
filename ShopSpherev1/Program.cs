using System.Text;

using FluentValidation;

using Hangfire;

using HealthChecks.UI.Client;

using Microsoft.AspNetCore.Authentication.JwtBearer;

using Microsoft.AspNetCore.Diagnostics.HealthChecks;

using Microsoft.AspNetCore.RateLimiting;

using Microsoft.EntityFrameworkCore;

using Microsoft.IdentityModel.Tokens;

using Scalar.AspNetCore;

using Serilog;

using Serilog.Events;

using ShopSphere.Application.Interfaces;

using ShopSphere.Application.Interfaces.Auth_Interfaces;

using ShopSphere.Application.Interfaces.Common;

using ShopSphere.Application.Interfaces.InventoryInterfaces;

using ShopSphere.Application.Interfaces.OrderInterfaces;

using ShopSphere.Application.Interfaces.ProductInterfaces.IProductRepositories;

using ShopSphere.Application.Interfaces.ProductInterfaces.IProductServices;

using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ProjectInterface;

using ShopSphere.Application.Interfaces.Resolve_Refund_Report_Interface.ServiceInterface;

using ShopSphere.Application.Interfaces.SellerInterfaces;

using ShopSphere.Application.Interfaces.StoreInterfaces;

using ShopSphere.Application.Mappings;

using ShopSphere.Application.Services;

using ShopSphere.Application.Services.Auth_Services;

using ShopSphere.Application.Services.InventoryService;

using ShopSphere.Application.Services.ProductServices;

using ShopSphere.Application.Services.Resolve_Refund_Report_Service;

using ShopSphere.Application.Services.SellerService;

using ShopSphere.Application.Services.StoreService;

using ShopSphere.Application.Validators.Resolve_Refund_Report_Validator;

using ShopSphere.Infrastructure.Data;

using ShopSphere.Infrastructure.Repositories;

using ShopSphere.Infrastructure.Repositories.Auth_Repositories;

using ShopSphere.Infrastructure.Repositories.InventoryRepository;

using ShopSphere.Infrastructure.Repositories.ProductRepositories;

using ShopSphere.Infrastructure.Repositories.Resolve_Refund_Report_Repository;

using ShopSphere.Infrastructure.Repositories.SellerRepository;

using ShopSphere.Infrastructure.Repositories.StoreRepository;

using ShopSphere.Infrastructure.Services.Auth_Services;

using ShopSphere.Infrastructure.Services.ProductServices;

using ShopSphere.Middleware;

var builder = WebApplication.CreateBuilder(args);

// 1. Configure Serilog

Log.Logger = new LoggerConfiguration()

	.MinimumLevel.Information()

	.MinimumLevel.Override("Microsoft", LogEventLevel.Warning)

	.MinimumLevel.Override("System", LogEventLevel.Warning)

	.Enrich.FromLogContext()

	.Enrich.WithProcessId()

	.WriteTo.Console()

	.WriteTo.File("Logs/ShopSphereLog-.txt", rollingInterval: RollingInterval.Day, retainedFileCountLimit: 30)

	.CreateLogger();

builder.Host.UseSerilog();

// ⭐ UPDATED: Fetch the exact string from Azure App Service Environment Variables

var connectionString = builder.Configuration["ConnectionString"];

if (string.IsNullOrEmpty(connectionString))

{

	throw new InvalidOperationException("Connection string not found in Configuration or Environment Variables.");

}

builder.Services.AddDbContext<ShopSphereDbContext>(options =>

	options.UseSqlServer(connectionString));

// HangFire configuration

builder.Services.AddHangfire(configuration => configuration

	.SetDataCompatibilityLevel(CompatibilityLevel.Version_180)

	.UseSimpleAssemblyNameTypeSerializer()

	.UseRecommendedSerializerSettings()

	.UseSqlServerStorage(connectionString));

builder.Services.AddHangfireServer();

builder.Services.AddAutoMapper(cfg => { }, typeof(MappingProfile));

// For JWT Authentication

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)

	.AddJwtBearer(options =>

	{

		options.TokenValidationParameters = new TokenValidationParameters

		{

			ValidateIssuer = true,

			ValidateAudience = true,

			ValidateLifetime = true,

			ValidateIssuerSigningKey = true,

			ValidIssuer = builder.Configuration["Jwt:Issuer"],

			ValidAudience = builder.Configuration["Jwt:Audience"],

			IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"])),

			RoleClaimType = System.Security.Claims.ClaimTypes.Role

		};

		options.Events = new JwtBearerEvents

		{

			OnMessageReceived = context =>

			{

				var token = context.Request.Cookies["AccessToken"];

				if (!string.IsNullOrEmpty(token))

				{

					context.Token = token;

				}

				return Task.CompletedTask;

			}

		};

	});

// Add Health Check services

builder.Services.AddHealthChecks()

	.AddSqlServer(connectionString: connectionString, name: "SQL-Server")

	.AddPingHealthCheck(setup => { setup.AddHost("google.com", 1000); }, name: "Network-Ping");

//Rate Limiting

builder.Services.AddRateLimiter(options =>

{

	options.AddFixedWindowLimiter("login-policy", opt =>

	{

		opt.Window = TimeSpan.FromMinutes(1);

		opt.PermitLimit = 5;

		opt.QueueLimit = 0;

	});

});

// ⭐ SINGLE CONSOLIDATED CORS POLICY ⭐

builder.Services.AddCors(options =>

{

	options.AddPolicy("AllowReactApp", policy =>

	{

		policy.WithOrigins("http://localhost:5173", "http://localhost:5174")

			  .AllowAnyHeader()

			  .AllowAnyMethod()

			  .AllowCredentials(); // Required because you are using Cookies for JWT

	});

});

builder.Services.AddApplicationInsightsTelemetry();

// For Swagger

builder.Services.AddEndpointsApiExplorer();

builder.Services.AddSwaggerGen();

// ⭐ NEW: Required for the Local ImageService Fallback URL Generation ⭐

builder.Services.AddHttpContextAccessor();

// --- Repositories & Services Registration ---

builder.Services.AddScoped<IUserRepository, UserRepository>();

builder.Services.AddScoped<AuthService>();

builder.Services.AddScoped<IEmailService, EmailService>();

builder.Services.AddScoped<IJwtService, JwtService>();

builder.Services.AddScoped<CookiesService>();

builder.Services.AddScoped<IAuditLogRepository, AuditLogRepository>();

builder.Services.AddScoped<AuditLogService>();

builder.Services.AddScoped<IProductRepository, ProductRepository>();

builder.Services.AddScoped<IProductService, ProductService>();

builder.Services.AddScoped<IImageService, ImageService>(); // Image Service Registered Here

builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();

builder.Services.AddScoped<ICategoryService, CategoryService>();

builder.Services.AddScoped<IProductAttributeRepository, ProductAttributeRepository>();

builder.Services.AddScoped<IProductAttributeService, ProductAttributeService>();

builder.Services.AddScoped<ISellerRepository, SellerRepository>();

builder.Services.AddScoped<ISellerService, SellerService>();

builder.Services.AddScoped<IStoreRepository, StoreRepository>();

builder.Services.AddScoped<IStoreService, StoreService>();

builder.Services.AddScoped<IInventoryRepository, InventoryRepository>();

builder.Services.AddScoped<IInventoryService, InventoryService>();

builder.Services.AddScoped<IOrderCancellationRepository, OrderCancellationRepository>();

builder.Services.AddScoped<IRefundRepository, RefundRepository>();

builder.Services.AddScoped<IReturnRequestRepository, ReturnRequestRepository>();

builder.Services.AddScoped<IDisputeRepository, DisputeRepository>();

builder.Services.AddScoped<IReportRepository, ReportRepository>();

builder.Services.AddScoped<IRefundService, RefundService>();

builder.Services.AddScoped<IReturnRequestService, ReturnRequestService>();

builder.Services.AddScoped<IOrderCancellationService, OrderCancellationService>();

builder.Services.AddScoped<IDisputeService, DisputeService>();

builder.Services.AddScoped<IReportService, ReportService>();

builder.Services.AddScoped<IOrderRepository, OrderRepository>();

builder.Services.AddScoped<IPaymentRepository, PaymentRepository>();

builder.Services.AddScoped<IShipmentRepository, ShipmentRepository>();

builder.Services.AddScoped<INotificationRepository, NotificationRepository>();

builder.Services.AddScoped<ICartRepository, CartRepository>();

builder.Services.AddScoped<IOrderService, OrderService>();

builder.Services.AddScoped<IShipmentService, ShipmentService>();

builder.Services.AddScoped<INotificationService, NotificationService>();

builder.Services.AddScoped<ICartService, CartService>();

builder.Services.AddAutoMapper(cfg =>

{

	cfg.LicenseKey = "YOUR_LICENSE_KEY_HERE";

	cfg.AddProfile<SellerProfile>();

	cfg.AddProfile<StoreProfile>();

	cfg.AddProfile<InventoryProfile>();

	cfg.AddProfile<MappingProfile>();

	cfg.AddProfile<ResolveReturnProfile>();

});

builder.Services.AddControllers()

	.AddJsonOptions(options => {

		options.JsonSerializerOptions.DefaultIgnoreCondition =

			System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull;

	});

builder.Services.AddControllersWithViews();

builder.Services.AddOpenApi(options =>

{

	options.AddDocumentTransformer((document, context, cancellationToken) =>

	{

		document.Info.Version = string.Empty;

		document.Info.Title = "ShopSphere";

		return Task.CompletedTask;

	});

});

// Fluent Validation

builder.Services.AddValidatorsFromAssemblyContaining<CreateReturnRequestValidator>();

var app = builder.Build();

// --- HTTP PIPELINE ---

app.UseMiddleware<ExceptionHandlingMiddleware>();

app.UseSerilogRequestLogging(options =>

{

	options.GetLevel = (httpContext, elapsedMs, ex) =>

	{

		if (ex != null) return LogEventLevel.Error;

		if (elapsedMs > 1000) return LogEventLevel.Warning;

		return LogEventLevel.Information;

	};

	options.EnrichDiagnosticContext = (diag, ctx) =>

	{

		var requestId = ctx.TraceIdentifier;

		diag.Set("RequestId", requestId);

	};

});

if (app.Environment.IsDevelopment())

{

	app.MapOpenApi();

	app.MapScalarApiReference();

	app.UseSwagger();

	app.UseSwaggerUI();

}

app.MapHealthChecks("/health", new HealthCheckOptions

{

	ResponseWriter = UIResponseWriter.WriteHealthCheckUIResponse

});

app.UseHangfireDashboard();

RecurringJob.AddOrUpdate<IReportService>(

	"daily-reports",

	service => service.GenerateDailyReportsAsync(),

	Cron.Minutely);

app.UseHttpsRedirection();

// ⭐ NEW: CRITICAL FOR SERVING LOCAL IMAGES ⭐

app.UseStaticFiles();

// ⭐ CORS must be placed exactly here (after StaticFiles/Routing, before Auth) ⭐

app.UseCors("AllowReactApp");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("index.html");

app.Run();
