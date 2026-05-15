using System.ComponentModel.DataAnnotations;

namespace ShopSphere.Application.DTO.InventoryDTO;

public class StockAdjustmentRequest
{
	[Required]
	[Range(int.MinValue, int.MaxValue, ErrorMessage = "Adjustment must be a non-zero value.")]
	public int DeltaQuantity { get; set; }
}