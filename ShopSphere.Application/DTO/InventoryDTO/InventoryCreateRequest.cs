using System.ComponentModel.DataAnnotations;

namespace ShopSphere.Application.DTO.InventoryDTO;

public class InventoryCreateRequest
{
	[Required] 
	public Guid ProductId { get; set; }
	[Required] 
	public Guid SellerId { get; set; }
	[Range(0, int.MaxValue)] 
	public int AvailableQuantity { get; set; }
	[Range(0, int.MaxValue)] 
	public int ReorderThreshold { get; set; }
}