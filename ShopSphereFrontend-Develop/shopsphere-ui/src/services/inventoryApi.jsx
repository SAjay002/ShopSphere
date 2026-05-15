import api from '../configs/api';

export const createInventoryApi = async (data) => {
  try {
    const response = await api.post('/Inventory', data);
    return { success: true, data: response.data.data };
  } catch (error) {
    return { success: false, error: error.response?.data?.message || "Failed to create inventory" };
  }
};
export const fetchInventoryApi = async (sellerId) => {
  try {
    const response = await api.get(`/Inventory/${sellerId}/GetBySeller`);
    // Your ApiResponse<T> wrapper likely puts the data in response.data.data
    return { success: true, data: response.data.data };
  } catch (error) {
    return { success: false, error: error.response?.data?.message || "Fetch failed" };
  }
};
export const adjustStockApi = async (id, delta) => {
  return await api.post(`/Inventory/${id}/adjust`, { deltaQuantity: delta });
};

export const updateThresholdApi = async (id, threshold) => {
  return await api.patch(`/Inventory/${id}/threshold`, { reorderThreshold: threshold });
};
