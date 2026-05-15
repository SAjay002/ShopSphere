using AutoMapper;
using ShopSphere.Application.DTO.SellerDTO;
using ShopSphere.Domain.Entities;
using ShopSphere.Domain.Enums;
using ShopSphere.Domain.Enums.Seller_StoreEnum;

namespace ShopSphere.Application.Mappings
{
	public class SellerProfile : Profile
	{
		public SellerProfile()
		{
			// Domain -> DTO (string -> enum with conditional operator; NO out var)
			// Domain -> DTO
			CreateMap<Seller, SellerReadDTO>()
				.ForMember(d => d.SellerID, m => m.MapFrom(s => s.SellerId))
				.ForMember(d => d.UserID, m => m.MapFrom(s => s.UserId))
				.ForMember(d => d.ComplianceStatus, m => m.MapFrom((src, dest) =>
				{
					// By using a block body or MapFrom with the source object, 
					// we avoid the Expression Tree constraint.
					return (Enum.TryParse<SellerComplianceStatus>(src.ComplianceStatus, true, out var status)
							? status
							: SellerComplianceStatus.Pending).ToString();
				}));

			// DTO -> Domain (Create) — ComplianceStatus is server-owned (Pending)
			CreateMap<SellerCreateDTO, Seller>()
				.ForMember(d => d.SellerId, m => m.Ignore())
				.ForMember(d => d.UserId, m => m.MapFrom(s => s.UserID))
				.ForMember(d => d.StoreName, m => m.MapFrom(s => s.StoreName))
				.ForMember(d => d.ComplianceStatus, m => m.Ignore()); // set in service to "Pending"
		}
	}
}