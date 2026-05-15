import { useState } from 'react';

export const useError = () => {
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleAxiosError = (err) => {
    // 1. Dig into your ApiResponse middleware wrapper
    const apiResponse = err.response?.data?.response;
    
    if (apiResponse?.message) {
      setServerError(apiResponse.message);
    } 
    // 2. Handle standard .NET validation errors (400 Bad Request)
    else if (err.response?.data?.errors) {
      const firstError = Object.values(err.response.data.errors).flat()[0];
      setServerError(firstError);
    } 
    else {
      setServerError("An unexpected server error occurred.");
    }
    console.log("Axios Error Handled:", apiResponse.message);
  };

  const clearErrors = () => {
    setFieldErrors({});
    setServerError('');
  };

  return {
    fieldErrors,
    setFieldErrors,
    serverError,
    setServerError,
    handleAxiosError,
    clearErrors
  };
};