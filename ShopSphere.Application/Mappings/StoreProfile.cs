using AutoMapper;
using ShopSphere.Application.DTO.StoreDTO;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Mappings
{
	public class StoreProfile : Profile
	{
		public StoreProfile()
		{
			// Domain -> DTO
			CreateMap<SellerStore, StoreReadDTO>()
				.ForMember(d => d.StoreID, m => m.MapFrom(s => s.StoreId))
				.ForMember(d => d.SellerID, m => m.MapFrom(s => s.SellerId))

				// --- ADD THIS LINE TO FIX THE STORE NAME ---
				.ForMember(d => d.StoreName, m => m.MapFrom(s => s.Seller.StoreName))
				// --------------------------------------------

				.ForMember(d => d.ReviewCount, m => m.MapFrom(s => s.ReviewCount))
				.ForMember(d => d.Status, m => m.MapFrom((src, dest) =>
				{
					return Enum.TryParse<StoreStatus>(src.Status, true, out var result)
						   ? result.ToString()
						   : StoreStatus.Inactive.ToString();
				}));

			// DTO -> Domain (Create)
			CreateMap<StoreCreateDTO, SellerStore>()
				.ForMember(d => d.StoreId, m => m.Ignore())
				.ForMember(d => d.SellerId, m => m.MapFrom(s => s.SellerID))
				.ForMember(d => d.Rating, m => m.Ignore()) // Logic handles this
				.ForMember(d => d.ReviewCount, m => m.Ignore()) // Should start at 0
				.ForMember(d => d.Status, m => m.Ignore());

			// DTO -> Domain (Seller Update)
			CreateMap<StoreUpdateDTO, SellerStore>()
				.ForMember(d => d.StoreId, m => m.Ignore())
				.ForMember(d => d.SellerId, m => m.Ignore())
				.ForMember(d => d.Rating, m => m.Ignore()) // Prevent manual rating override
				.ForMember(d => d.ReviewCount, m => m.Ignore()) // Prevent manual count override
				.ForMember(d => d.Status, m => m.Ignore())
				.ForAllMembers(opts => opts.Condition((src, dest, srcMember) => srcMember != null));
		}

		private static StoreStatus ParseStatus(string? status)
		{
			return Enum.TryParse<StoreStatus>(status, true, out var result)
				? result
				: StoreStatus.Inactive;
		}
	}
}