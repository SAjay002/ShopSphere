import api from '../configs/api';
export const updateSellerProfile = async (sellerId, storeName) => {
  const { data } = await api.patch(`/Sellers/${sellerId}/self`, { storeName });
  return data;
};

export const updateStoreDetails = async (storeId, payload) => {
  const { data } = await api.patch(`/Stores/${storeId}`, payload);
  return data;
};

export const updateStoreAdminStatus = async (storeId, payload) => {
  const { data } = await api.patch(`/Stores/${storeId}/admin`, payload);
  return data;
};

export const fetchAllStores = async (page = 1, size = 10) => {
  // Matches your Backend: [HttpGet] GetAllPaged([FromQuery] int page, [FromQuery] int size)
  const { data } = await api.get(`/Stores?page=${page}&size=${size}`);
  return data;
};

export const fetchAllStoresUnpaginated = async () => {
  const { data } = await api.get('/Stores/all-unpaginated');
  return data;
};