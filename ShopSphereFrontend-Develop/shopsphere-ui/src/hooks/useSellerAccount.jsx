import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../configs/api';
import { useError } from './useErrors';
import toast from 'react-hot-toast';
/**
 * Manages the seller lifecycle for a customer: 
 * Application status, store setup, and dashboard switching.
 */
export const useSellerAccount = (userData) => {
  const navigate = useNavigate();
  const { serverError, clearErrors } = useError();
  // UI States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Data States
  const [sellerStatus, setSellerStatus] = useState('none'); // none, pending, approved, suspended
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);

  const fetchSellerStatus = useCallback(async () => {

    if (!userData?.userId) {
      setIsLoadingStatus(false);
      return;
    }

    try {
      const response = await api.get('/Sellers');
      const allSellers = response.data?.data?.items || [];
      
      // Match the current user to a seller record
      const myRecord = allSellers.find(s => s.userID === userData.userId);

      if (myRecord) {
        setSellerStatus(myRecord.complianceStatus?.toLowerCase() || 'pending');
      } else {
        setSellerStatus('none');
      }
    } catch (err) {
      console.error("useSellerAccount Error:", err);
      setSellerStatus('none');
    } finally {
      setIsLoadingStatus(false);
    }
  }, [userData?.userId]);

  useEffect(() => {
    fetchSellerStatus();
  }, [fetchSellerStatus]);

  const applyForSellerAccount = async (formData) => {
    clearErrors();
    setIsLoading(true);
    try {
      // 1. Create Seller Entry
      const sellerRes = await api.post(`/Sellers`, {
        userID: userData?.userId,
        storeName: formData.storeName
      });

      // 2. Create Store Entry using new SellerID
      const newSellerId = sellerRes.data.data.sellerID;
      await api.post(`/Stores`, {
        sellerID: newSellerId,
        categoryFocus: formData.category
      });

      setSellerStatus('pending');
      setIsModalOpen(false);
    } catch (err) {
      const errorMsg = err.response?.data?.response.message || "";
      console.log("Extracted Message:", errorMsg);
      if (errorMsg.toLowerCase().includes("verify your email")) {
        toast.error("Please verify your email before applying to be a seller.");  
        navigate('/profile');
      }
    }finally {
      setIsLoading(false);
    }
  };
  const toggleModal = (state) => {
    if (!state) clearErrors();
    setIsModalOpen(state);
  };

  const switchToSellerConsole = () => {
    navigate('/sellerpage');
  };

  return {
    sellerStatus,
    isLoadingStatus,
    isModalOpen,
    setIsModalOpen: toggleModal,
    isLoading,
    serverError,
    applyForSellerAccount,
    switchToSellerConsole,
    refreshStatus: fetchSellerStatus
  };
};