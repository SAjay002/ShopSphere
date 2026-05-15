using AutoMapper;
using Microsoft.IdentityModel.Tokens;
using ShopSphere.Application.DTO.ProductsDTO;
using ShopSphere.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // These are custom member mappings. 

            CreateMap<Product, ProductResponseDto>()
            .ForMember(dest => dest.ProductAttributes, opt => opt.MapFrom(src => src.ProductAttributes));

            CreateMap<ProductRequestDto, Product>()
            .ForMember(dest => dest.ProductId, opt => opt.Ignore())
            .ForMember(dest => dest.ProductAttributes, opt => opt.Ignore()) 
            .ForMember(dest => dest.IsDeleted, opt => opt.Ignore())
		    .ForMember(dest => dest.Status, opt => opt.MapFrom(src =>
		     string.IsNullOrWhiteSpace(src.Status) ? "Inactive" : src.Status));

			CreateMap<Category, CategoryResponseDto>();

            CreateMap<CategoryRequestDto, Category>()
            .ForMember(dest => dest.CategoryId, opt => opt.Ignore()); // extra safety to make sure even by mistake we don't overwrite the ID when updating


            CreateMap<ProductAttribute, ProductAttributeResponseDto>();

            CreateMap<ProductAttributeRequestDto, ProductAttribute>()
            .ForMember(dest => dest.AttributeId, opt => opt.Ignore());
        }
    }
}
