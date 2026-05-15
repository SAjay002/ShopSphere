import { useState, useEffect } from 'react';
import { fetchCategoriesApi } from '../services/categoryApi';
// hooks/useCategories.js
export const useCategories = (shouldFetch = false) => {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!shouldFetch) return;

    const getCategories = async () => {
      setIsLoading(true);
      try {
        const response = await fetchCategoriesApi();
        
        const actualArray = response?.data || [];
        
        setCategories(actualArray);
      } catch (err) {
        console.error("Hook Fetch Error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    getCategories();
  }, [shouldFetch]);

  return { categories, isLoading };
};