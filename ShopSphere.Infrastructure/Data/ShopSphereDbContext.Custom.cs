using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using ShopSphere.Domain.Entities;
using System;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;

namespace ShopSphere.Infrastructure.Data
{
	public partial class ShopSphereDbContext
	{
		private readonly ILogger<ShopSphereDbContext> _logger;
		public ShopSphereDbContext(DbContextOptions<ShopSphereDbContext> options, ILogger<ShopSphereDbContext> logger)
			: base(options)
		{
			_logger = logger;
		}

		partial void OnModelCreatingPartial(ModelBuilder modelBuilder)
		{
			modelBuilder.Entity<Category>().HasQueryFilter(c => !c.IsDeleted);
			modelBuilder.Entity<Product>().HasQueryFilter(p => !p.IsDeleted);
			modelBuilder.Entity<ProductAttribute>().HasQueryFilter(pa => !pa.IsDeleted);
		}

		public override async Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
		{
			// 1. Capture Changes
			var inventoryChanges = ChangeTracker.Entries<Inventory>()
				.Where(e => e.State == EntityState.Added || e.State == EntityState.Modified || e.State == EntityState.Deleted)
				.Select(e => new { e.Entity.ProductId, e.Entity.SellerId })
				.Distinct().ToList();

			var sellersToSync = ChangeTracker.Entries<Seller>()
				.Where(e => e.State == EntityState.Added || e.State == EntityState.Modified)
				.Select(e => e.Entity.SellerId)
				.Union(
					ChangeTracker.Entries<SellerStore>()
					.Where(e => e.State == EntityState.Added || e.State == EntityState.Modified)
					.Select(e => e.Entity.SellerId)
				).Distinct().ToList();

			// 2. Save the primary changes to the Database FIRST so we can read the fresh data
			var result = await base.SaveChangesAsync(cancellationToken);

			bool requiresSecondarySave = false;

			// 3. Trigger sync for specific products
			foreach (var item in inventoryChanges)
			{
				if (await SyncSpecificSellerProductStatus(item.ProductId, item.SellerId))
				{
					requiresSecondarySave = true;
				}
			}

			// 4. Trigger sync for ALL products under a Seller
			foreach (var sId in sellersToSync)
			{
				var productIds = await Products.AsNoTracking().IgnoreQueryFilters()
					.Where(p => p.SellerId == sId)
					.Select(p => p.ProductId).ToListAsync(cancellationToken);

				foreach (var pId in productIds)
				{
					if (await SyncSpecificSellerProductStatus(pId, sId))
					{
						requiresSecondarySave = true;
					}
				}
			}

			// ⭐ THE PRO FIX: Save all the cascaded product updates in ONE single batch transaction!
			if (requiresSecondarySave)
			{
				await base.SaveChangesAsync(cancellationToken);
			}

			return result;
		}

		// Changed return type to bool so we know if a change was actually made
		private async Task<bool> SyncSpecificSellerProductStatus(Guid productId, Guid sellerId)
		{
			var inventory = await Inventories.AsNoTracking().IgnoreQueryFilters()
				.FirstOrDefaultAsync(i => i.ProductId == productId && i.SellerId == sellerId);

			var seller = await Sellers.AsNoTracking().IgnoreQueryFilters().FirstOrDefaultAsync(s => s.SellerId == sellerId);
			var store = await SellerStores.AsNoTracking().IgnoreQueryFilters().FirstOrDefaultAsync(ss => ss.SellerId == sellerId);

			var product = await Products.IgnoreQueryFilters()
				.FirstOrDefaultAsync(p => p.ProductId == productId && p.SellerId == sellerId);

			if (product != null)
			{
				bool hasStock = inventory != null && (inventory.AvailableQuantity ?? 0) > 0;
				bool isSellerApproved = seller != null && string.Equals(seller.ComplianceStatus?.Trim(), "Approved", StringComparison.OrdinalIgnoreCase);
				bool isStoreActive = store != null && string.Equals(store.Status?.Trim(), "Active", StringComparison.OrdinalIgnoreCase);

				string newStatus = (hasStock && isSellerApproved && isStoreActive) ? "Active" : "Inactive";

				if (product.Status != newStatus)
				{
					this.Entry(product).Property(p => p.Status).IsModified = true;
					product.Status = newStatus;

					_logger.LogInformation("Syncing {PName}: Stock({S}), Approved({C}), Store({St}) -> New Status: {Status}",
						product.Name, hasStock, isSellerApproved, isStoreActive, newStatus);

					return true; // Return true to tell the main loop we need a secondary save
				}
			}
			return false; // No changes made
		}
	}
}