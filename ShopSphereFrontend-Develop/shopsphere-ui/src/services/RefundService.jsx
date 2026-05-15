import api from "../configs/api";

// Ensuring this matches your .NET Route: [Route("ShopSphere/[controller]")]
const REFUND_URL = "/ShopSphere/refunds";

export const refundService = {
  // 1. CUSTOMER: Get refunds for a specific customer
  getRefundsByCustomer: async (customerId) => {
    try {
      const { data } = await api.get(`${REFUND_URL}/customer/${customerId}`);
      return data;
    } catch (error) {
      console.error("Fetch Customer Refunds Error:", error.message);
      throw error;
    }
  },

  // 2. ADMIN: Get all refunds in the system
  getAllRefunds: async () => {
    try {
      const { data } = await api.get(`${REFUND_URL}/all`);
      console.log(data);
      return data;
    } catch (error) {
      console.error("Fetch All Refunds Error:", error.message);
      throw error;
    }
  },

  // 3. ADMIN: Process/Complete a Refund (PUT)
  processRefund: async (refundId) => {
    try {
      const { data } = await api.put(`${REFUND_URL}/${refundId}/process`);
      return data;
    } catch (error) {
      console.error("Process Refund Error:", error.message);
      throw error;
    }
  },

  // 4. ADMIN: Mark Refund as Failed (PATCH)
  failRefund: async (refundId) => {
    try {
      const { data } = await api.patch(`${REFUND_URL}/${refundId}/fail`);
      return data;
    } catch (error) {
      console.error("Fail Refund Error:", error.message);
      throw error;
    }
  },
};
