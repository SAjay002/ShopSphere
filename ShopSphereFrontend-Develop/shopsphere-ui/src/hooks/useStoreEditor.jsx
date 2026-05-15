import { useState, useEffect } from 'react';
import { fetchCategoriesApi } from '../services/categoryApi';
import { 
  updateSellerProfile, 
  updateStoreDetails, 
  updateStoreAdminStatus 
} from '../services/storeApi';

export const useStoreEditor = (storeData, onRefresh) => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    storeName: '',
    categoryFocus: '',
    status: 'Inactive'
  });

  // Load Categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const result = await fetchCategoriesApi();
        const list = result.data?.items || result.data || result;
        setCategories(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    };
    loadCategories();
  }, []);

  // Sync with prop data
  useEffect(() => {
    if (storeData) {
      setFormData({
        storeName: storeData.storeName || '',
        categoryFocus: storeData.categoryFocus || '',
        status: storeData.status || 'Inactive'
      });
    }
  }, [storeData]);

  const toggleStatus = async () => {
    if (!storeData?.storeID) return;
    const newStatusValue = storeData.status === 'Active' ? 0 : 1;
    
    setLoading(true);
    try {
      await updateStoreAdminStatus(storeData.storeID, {
        categoryFocus: formData.categoryFocus,
        status: newStatusValue
      });
      onRefresh();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Status toggle failed" };
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    setLoading(true);
    try {
      await updateSellerProfile(storeData.sellerID, formData.storeName);
      await updateStoreDetails(storeData.storeID, { categoryFocus: formData.categoryFocus });
      onRefresh();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data?.message || "Profile update failed" };
    } finally {
      setLoading(false);
    }
  };

  return {
    formData,
    setFormData,
    categories,
    loading,
    toggleStatus,
    saveProfile
  };
};