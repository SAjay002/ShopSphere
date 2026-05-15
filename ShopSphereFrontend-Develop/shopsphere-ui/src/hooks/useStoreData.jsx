import { useState, useEffect, useCallback } from 'react';
import { fetchAllStores } from '../services/storeApi';

export const useStoreData = (page = 1, size = 10) => {
  const [stores, setStores] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
     const response = await fetchAllStores(page, size);
      
      // Handle the standard ApiResponse structure { data: { items: [], total: 0 } }
      const result = response.data?.data || response.data || response;
      
      setStores(result.items || result); 
      setTotalCount(result.total || (Array.isArray(result) ? result.length : 0));
      setError(null);
    } catch (err) {
      console.error("Store API Error:", err);
      setError(err.message || "Could not load stores");
    } finally {
      setLoading(false);
    }
  }, [page, size]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  return {
    stores,
    totalCount,
    loading,
    error,
    refresh: fetchStores
  };
};