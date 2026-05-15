import api from "../configs/api";

const API_BASE = import.meta.env.VITE_BACKEND_API_URL;

export const registerSellerAndStore = async (userId, formData) => {
  // Create the Seller
  const sellerResponse = await api.post("/Sellers", {
    userID: userId,
    storeName: formData.storeName,
  });

  const newSellerId = sellerResponse.data.data.sellerID;

  // Create the Store
  const storeResponse = await api.post("/Stores", {
    sellerID: newSellerId,
    categoryFocus: formData.category,
  });

  return { sellerId: newSellerId, storeData: storeResponse.data };
};

// 2. Profile: Get combined Seller + Store details
export const getFullSellerProfile = async (sellerId) => {
  if (!sellerId) return null;

  const [sellerRes, storeRes] = await Promise.all([
    api.get(`/Sellers/${sellerId}`),
    api.get("/Stores"),
  ]);

  
  const mySeller = sellerRes.data?.data || sellerRes.data;
  const allStores = storeRes.data?.data?.items || [];
  const myStore = allStores.find((st) => st.sellerID === sellerId);
  return {
    ...mySeller,
    rating: myStore?.rating || "0.0",
    categoryFocus: myStore?.categoryFocus || "General",
    status: myStore?.status || "Inactive",
    storeID: myStore?.storeID,
    complianceStatus: mySeller?.complianceStatus || "Pending",
  };
};
export const fetchAllSellersPagedApi = async (page = 0, size = 8) => {
    const { data } = await api.get(`/Sellers?page=${page}&size=${size}`);
    return data;
};

export const fetchAllPendingSellerApi = async() =>{
  const {data} = await api.get(`/Sellers/pending`);
  return data;
}
// export { fetchAllSellersPagedApi, fetchCategoriesApi, fetchSellerProductsApi, fetchAllPendingSellerApi };
