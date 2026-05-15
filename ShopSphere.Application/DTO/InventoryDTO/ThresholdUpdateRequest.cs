using System.ComponentModel.DataAnnotations;

namespace ShopSphere.Application.DTO.InventoryDTO;

public class ThresholdUpdateRequest
{
	[Required]
	[Range(0, int.MaxValue, ErrorMessage = "ReorderThreshold is required.")]
	public int ReorderThreshold { get; set; }
}
