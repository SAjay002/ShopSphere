import { useState, useEffect, useMemo, useCallback } from 'react';
import api from '../configs/api';
import { fetchCategoriesApi } from '../services/categoryApi'
import { fetchAllStoresUnpaginated } from '../services/storeApi'
import { fetchAllProductsApi } from '../services/productApi'
import toast from 'react-hot-toast';
export const useAdmin = () => {
  const [activeTab, setActiveTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [sellers, setSellers] = useState({ items: [], total: 0 });
  const [appStatusFilter, setAppStatusFilter] = useState('Pending');
  const [categories, setCategories] = useState([]);

  const [globalProducts, setGlobalProducts] = useState([]);

  const [newCat, setNewCat] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  
  const fetchData = useCallback(async () => {
    try {
      const [pendingRes, allSellersRes, catRes, prodRes] = await Promise.all([
        api.get(`/Sellers/pending`),
       fetchAllStoresUnpaginated(),
        fetchCategoriesApi(),
        fetchAllProductsApi()
      ]);

      

      const pendingData = pendingRes.data?.data || pendingRes.data || [];
      setApplications(pendingData);

      console.log("RAW STORE API RESPONSE:", allSellersRes);
      
      // 1. Update Sellers
      const storeData = allSellersRes.data?.data || allSellersRes.data || allSellersRes;
      setSellers({
        items: Array.isArray(storeData) ? storeData : (storeData.items || []),
        total: Array.isArray(storeData) ? storeData.length : (storeData.total || 0)
      });

      // 2. MISSING: Update Categories 
      const catItems = catRes.data?.data || catRes.data || [];
      setCategories(catItems);

      // 3. MISSING: Update Global Products (The fix for your issue)
      const prodItems = prodRes.data?.data || prodRes.data || [];
      setGlobalProducts(prodItems);
    } catch (error) {
      console.error("HQ Sync Error:", error);
    }
  }, []);
  useEffect(() => { fetchData(); }, []);
  const handleStatusUpdate = async (sellerId, newStatus) => {
    try {
      const seller = applications.find(a => a.sellerId === sellerId) ||
        sellers.items.find(s => s.sellerId === sellerId);
      await api.patch(`/Sellers/${sellerId}/admin`, {
        storeName: seller.storeName,
        complianceStatus: Number.parseInt(newStatus)
      });
      fetchData();
      toast.success("Status updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Error updating status.");
    }
  };

  const filteredApplications = useMemo(() => {
    if (appStatusFilter === 'All') return applications;
    return applications.filter(app => (app.complianceStatus || "Pending") === appStatusFilter);
  }, [applications, appStatusFilter]);
  
  useEffect(() => {
    setCurrentPage(1);
  }, [appStatusFilter]);

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredApplications.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredApplications, currentPage]);

  const totalPages = Math.ceil(filteredApplications.length / itemsPerPage);
  const filteredProducts = useMemo(() => {
    if (selectedCategory === "All") return globalProducts;
    return globalProducts.filter(p =>
      p.category?.toLowerCase().trim() === selectedCategory.toLowerCase().trim() ||
      p.categoryID === selectedCategory
    );
  }, [globalProducts, selectedCategory]);

  return {
    activeTab, setActiveTab,
    applications, filteredApplications,
    appStatusFilter, setAppStatusFilter,
    categories, setCategories,
    newCat, setNewCat,
    selectedCategory, setSelectedCategory,
    currentPage, setCurrentPage,
    globalProducts,
    data: paginatedData,
    totalPages, 
    itemsPerPage, filteredProducts,
    handleStatusUpdate,
    sellers
  };
};