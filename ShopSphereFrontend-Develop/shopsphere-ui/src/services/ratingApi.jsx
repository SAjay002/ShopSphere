import api from "../configs/api";

const API_BASE = import.meta.env.VITE_BACKEND_API_URL;

export const ratingService = {
  /**
   * Submits a new product review and rating
   * @param {Object} reviewData - { productID, userID, rating }
   */
  submitReview: async (reviewData) => {
    const response = await api.post("/Stores/rate-by-product", reviewData);
    return response.data;
  }
};