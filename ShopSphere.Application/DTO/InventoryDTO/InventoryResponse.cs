namespace ShopSphere.Application.DTO.InventoryDTO;

public class InventoryResponse
{
	public Guid InventoryId { get; set; }
	public Guid ProductId { get; set; }
	public Guid SellerId { get; set; }
	public int AvailableQuantity { get; set; }
	public int ReorderThreshold { get; set; }
	public bool LowStock { get; set; }
}
