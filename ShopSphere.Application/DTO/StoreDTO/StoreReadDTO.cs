using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.DTO.StoreDTO
{
	public class StoreReadDTO
	{
		public Guid StoreID { get; set; }
		public Guid SellerID { get; set; }
		public string StoreName { get; set; }
		public string? CategoryFocus { get; set; }
		public decimal? Rating { get; set; }
		public int ReviewCount { get; set; }
		public String Status { get; set; }
	}
}