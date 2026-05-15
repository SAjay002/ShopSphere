using System;
using System.Collections.Generic;
using System.Text;
using FluentValidation;
using ShopSphere.Application.DTOs.ProjectDTO;

namespace ShopSphere.Application.Validators.Resolve_Refund_Report_Validator
{
    public class CreateReturnRequestValidator:AbstractValidator<CreateReturnRequestDto>
    {
		public CreateReturnRequestValidator()
		{
			RuleFor(x => x.OrderItemId)
				.NotEmpty()
				.WithMessage("OrderItemId is required");

			RuleFor(x => x.Reason)
				.NotEmpty()
				.MaximumLength(255);
		}

	}
}
