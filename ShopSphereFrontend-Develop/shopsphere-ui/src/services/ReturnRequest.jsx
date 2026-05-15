import api from "../configs/api";

// Use the exact Capital 'S' from your C# Route
const API_BASE_URL = "/ShopSphere/ReturnRequests";

export const returnService = {
  // 1. GET: List returns for a specific customer
  getByCustomer: async (customerId) => {
    try {
      const { data } = await api.get(
        `${API_BASE_URL}/customers/${customerId}/returns`,
      );
      return data;
    } catch (error) {
      console.error("Fetch Returns Error:", error.message);
      throw error;
    }
  },

  // 2. POST: Create new return with Image upload
  createReturn: async (data) => {
    try {
      const formData = new FormData();

      // Ensure these values exist before appending
      formData.append("OrderItemId", data.orderItemId);
      formData.append("Quantity", parseInt(data.quantity) || 1); // Force integer
      formData.append("Reason", data.reason);

      // Note: Ensure 'data.proofImage' is the actual File object from the input
      if (data.proofImage) {
        formData.append("ProofImage", data.proofImage);
      }

      const response = await api.post(`${API_BASE_URL}/returns`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          // The 'api' instance usually handles Authorization,
          // but if it's failing, you might need to check your interceptor.
        },
      });
      return response.data;
    } catch (error) {
      // IMPORTANT: Log error.response.data to see the specific Validation Errors from .NET
      if (error.response) {
        console.error("Backend Validation Error:", error.response.data);
      }
      throw error;
    }
  },

  // 3. GET: Single return detail
  getById: async (returnId) => {
    try {
      const { data } = await api.get(`${API_BASE_URL}/returns/${returnId}`);
      return data;
    } catch (error) {
      console.error("Fetch Return Detail Error:", error.message);
      throw error;
    }
  },

  // 4. GET: Admin/Ops view all returns
  getAllReturns: async () => {
    try {
      const { data } = await api.get(`${API_BASE_URL}/all`);
      console.log(data);
      return data;
    } catch (error) {
      console.error("Fetch All Returns Error:", error.message);
      throw error;
    }
  },

  // 5. PUT: Force Approve (Handles 204 No Content correctly)
  forceApprove: async (id) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${id}/force-approve`,
      );
      return data;
    } catch (error) {
      console.error("Force Approval Error:", error.message);
      throw error;
    }
  },

  // 6. PUT: Force Reject
  forceReject: async (id) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${id}/force-reject`,
      );
      return data;
    } catch (error) {
      console.error("Force Rejection Error:", error.message);
      throw error;
    }
  },
  schedulePickup: async (returnId) => {
    try {
      const { data } = await api.post(
        `${API_BASE_URL}/returns/${returnId}/schedule-pickup`,
      );
      return data;
    } catch (error) {
      console.error("Schedule Pickup Error:", error.message);
      throw error;
    }
  },

  // 8. POST: Mark as Received at Warehouse
  markReceived: async (returnId) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${returnId}/mark-received`,
      );
      return data;
    } catch (error) {
      console.error("Mark Received Error:", error.message);
      throw error;
    }
  },

  getReturnsBySeller: async (userId) => {
    try {
      const { data } = await api.get(`${API_BASE_URL}/seller/${userId}`);
      return data;
    } catch (error) {
      console.error("Fetch Seller Returns Error:", error.message);
      throw error;
    }
  },

  // 10. PUT: Seller Approve Return
  // Matches: /returns/{returnId}/approve
  approveReturn: async (returnId) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${returnId}/approve`,
      );
      return data;
    } catch (error) {
      console.error("Approve Return Error:", error.message);
      throw error;
    }
  },

  // 11. PUT: Seller Reject Return
  // Matches: /returns/{returnId}/reject
  rejectReturn: async (returnId) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${returnId}/reject`,
      );
      return data;
    } catch (error) {
      console.error("Reject Return Error:", error.message);
      throw error;
    }
  },

  // 12. PUT: Seller Escalate to Admin
  // Matches: /returns/{returnId}/escalate
  escalateReturn: async (returnId) => {
    try {
      const { data } = await api.put(
        `${API_BASE_URL}/returns/${returnId}/escalate`,
      );
      return data;
    } catch (error) {
      console.error("Escalate Return Error:", error.message);
      throw error;
    }
  },
};
