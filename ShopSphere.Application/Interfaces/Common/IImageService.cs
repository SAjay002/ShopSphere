using System;
using System.Collections.Generic;
using System.Text;
using Microsoft.AspNetCore.Http;

namespace ShopSphere.Application.Interfaces.Common
{
    public interface IImageService
    {
       Task<string> UploadImageAsync(IFormFile file);
    }
}
