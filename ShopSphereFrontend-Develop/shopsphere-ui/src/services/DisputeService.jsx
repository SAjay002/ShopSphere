import api from "../configs/api";

// Relative path since 'api' instance already has the baseURL
const PATH = "/disputes";

export const disputeService = {
  // 1. Fetch all disputes (Admin)
  getAllDisputes: async () => {
    const { data } = await api.get(`${PATH}/all`);
    return data;
  },

  // 2. Resolve a dispute (Admin)
  // disputeService.js

  resolveDispute: async (disputeId, resolutionData) => {
    try {
      // FIX: Match the C# DTO property names exactly (PascalCase)
      const payload = {
        DisputeId: disputeId,
        ResolutionType: resolutionData.type, // Map 'type' from modal to 'ResolutionType'
        ResolutionNote: resolutionData.note, // Map 'note' from modal to 'ResolutionNote'
        ResolvedBy: resolutionData.resolvedBy,
      };

      console.log("Sending Payload:", payload); // Debugging line

      const { data } = await api.put(`${PATH}/${disputeId}/resolve`, payload);
      return data;
    } catch (error) {
      // This is where your "ResolutionType is required" error is being logged
      console.error("Backend Validation Error:", error.response?.data);
      throw error;
    }
  },

  closeDispute: async (disputeId) => {
    const { data } = await api.put(`${PATH}/${disputeId}/close`);
    return data;
  },
  // 3. Respond to dispute (Admin)
  respondToDispute: async (disputeId, responseText) => {
    // Sending as a raw JSON string to match [FromBody] string expectation
    const { data } = await api.put(
      `${PATH}/${disputeId}/respond`,
      JSON.stringify(responseText),
      { headers: { "Content-Type": "application/json" } },
    );
    return data;
  },

  // 4. Get disputes for specific customer
  getDisputesByCustomer: async (customerId) => {
    const { data } = await api.get(`${PATH}/customer/${customerId}`);
    return data;
  },

  // 5. Create new dispute (Multipart/FormData)
  createDispute: async (disputeData) => {
    const formData = new FormData();
    formData.append("OrderItemId", disputeData.OrderItemId);
    formData.append("Issue", disputeData.Issue);
    formData.append("RaisedBy", disputeData.RaisedBy);

    if (disputeData.ProofImage) {
      formData.append("ProofImage", disputeData.ProofImage);
    }

    const { data } = await api.post(PATH, formData);
    return data;
  },

  getDisputesBySeller: async (sellerId) => {
    try {
      const { data } = await api.get(`${PATH}/seller/${sellerId}`);
      return data;
    } catch (error) {
      console.error("Error fetching seller disputes:", error.response?.data);
      throw error;
    }
  },
};
