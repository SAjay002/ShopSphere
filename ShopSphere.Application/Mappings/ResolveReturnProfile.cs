using AutoMapper;
using ShopSphere.Application.DTOs.ProjectDTO;
using ShopSphere.Domain.Entities;

namespace ShopSphere.Application.Mappings
{
	public class ResolveReturnProfile:Profile
	{
		public ResolveReturnProfile()
		{
			CreateMap<ReturnRequest, CreateReturnRequestDto>().ReverseMap();
			CreateMap<ReturnRequest, ReturnResponseDto>()
			.ReverseMap();
			// Inside your MappingProfile constructor
			CreateMap<Refund, RefundResponseDto>().ReverseMap();
		}
	}
}
