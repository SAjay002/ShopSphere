using System;
using System.Collections.Generic;
using System.Text;

namespace ShopSphere.Application.Common
{
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public int? StatusCode { get; set; } 
        public T? Data { get; set; }
        public List<string>? Errors { get; set; }

        public static ApiResponse<T> SuccessResponse(T data, string message = "Success", int? statusCode = null)
            => new() { Success = true, Data = data, Message = message, StatusCode = statusCode };

        public static ApiResponse<T> FailureResponse(string message, List<string>? errors = null, int? statusCode = null)
            => new() { Success = false, Message = message, Errors = errors, StatusCode = statusCode };
    }
}