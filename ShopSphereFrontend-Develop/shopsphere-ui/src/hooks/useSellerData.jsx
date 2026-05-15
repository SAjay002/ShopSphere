import { useState, useEffect, useCallback } from 'react';
import { getFullSellerProfile } from '../services/sellerApi';
import { fetchSellerProductsApi } from "../services/productApi";

export const useSellerData = (sellerId) => {
  const [products, setProducts] = useState([]);
  const [sellerData, setSellerData] = useState(null);
  // Change default to true ONLY if we actually have an ID to fetch
  const [isLoading, setIsLoading] = useState(!!sellerId);

  const loadAllSellerData = useCallback(async (isSilent = false) => {

    // 1. Guard: Don't fetch if there is no ID
    if (!sellerId) {
      setIsLoading(false); // Ensure loader stops if ID is missing
      return;
    }

    if (!isSilent) {
      setIsLoading(true);
    }
    try {
      const profile = await getFullSellerProfile(sellerId);
      if (profile) {
        setSellerData(profile);
        // Fetch products using the sellerID from the profile
        const productRes = await fetchSellerProductsApi(profile.sellerID);
        if (productRes.success) {
          setProducts(productRes.data);
        }
      }
    } catch (err) {
      console.error("Hook Error: Failed to load seller context", err);
    } finally {
      setIsLoading(false);
    }
  }, [sellerId]);

  useEffect(() => {

    // 2. Reset state when sellerId changes to avoid "ghost" data
    setProducts([]);
    setSellerData(null);


    if (sellerId) {
      loadAllSellerData();
    } else {
      setIsLoading(false); // Stop loader if sellerId is null/empty
    }
  }, [sellerId, loadAllSellerData]);

  return {
    products,
    sellerData,
    isLoading,
    refreshData: loadAllSellerData
  };
};