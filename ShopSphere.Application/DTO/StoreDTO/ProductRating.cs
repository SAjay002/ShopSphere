using System.ComponentModel.DataAnnotations;

namespace ShopSphere.Application.DTO.StoreDTO
{
	public class ProductRatingDTO
	{
		[Required]
		public Guid UserId { get; set; }
		[Required]
		public Guid ProductId { get; set; }
		[Required]
		[Range(1, 5, ErrorMessage = "Rating must be between 1 and 5 stars.")]
		public double Rating { get; set; } 
	}
}
