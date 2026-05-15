import api from "../configs/api"; // Importing your Axios config

const Admin_Seller_URL = "/reports"; // Base URL is already /ShopSphere

export const adminService = {
  getSellerDashboardData: async (sellerId, from, to) => {
    try {
      const response = await api.get(`${Admin_Seller_URL}/${sellerId}`, {
        params: { from, to },
      });
      return response.data;
    } catch (error) {
      console.error("Seller Dashboard Fetch Error:", error);
      throw error;
    }
  },

  getSellerPerformance: async (from, to) => {
    try {
      // Using axios 'params' instead of manual URLSearchParams
      const response = await api.get(`${Admin_Seller_URL}/seller-performance`, {
        params: { from, to },
      });

      const data = response.data;
      if (!Array.isArray(data)) return [];

      return data.map((item) => ({
        id: item.sellerId || item.SellerId,
        sellerName: item.sellerName || item.SellerName || "Unknown Seller",
        gmv: item.gmv || item.GMV || 0,
        orders: item.orderCount || item.OrderCount || 0,
        cancelRate: item.cancellationRate || item.CancellationRate || 0,
        returnRate: item.returnRate || item.ReturnRate || 0,
      }));
    } catch (error) {
      console.error("Service Error:", error);
      throw error;
    }
  },

  getGmvTrend: async (from, to) => {
    try {
      const response = await api.get(`${Admin_Seller_URL}/gmv-trend`, {
        params: { from, to },
      });

      const data = response.data;

      return data.map((item) => ({
        date: new Date(item.date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        gmv: item.gmv,
      }));
    } catch (error) {
      console.error("Trend Error:", error);
      throw error;
    }
  },

  getSlaReport: async (from, to) => {
    try {
      const response = await api.get(`${Admin_Seller_URL}/sla-report`, {
        params: { from, to },
      });
      return response.data;
    } catch (error) {
      console.error("SLA Report Fetch Error:", error);
      throw error;
    }
  },

  getDetailedSlaList: async (from, to) => {
    try {
      const response = await api.get(`${Admin_Seller_URL}/sla-details`, {
        params: { from, to },
      });

      const data = response.data;
      if (!Array.isArray(data)) return [];

      return data.map((item) => ({
        orderId: item.orderId || item.OrderId,
        sellerName: item.sellerName || item.SellerName,
        orderDate: item.orderDate || item.OrderDate,
        expectedDate: item.expectedDate || item.ExpectedDate,
        actualDate: item.actualDate || item.ActualDate,
        delayDays: item.delayDays || item.DelayDays || 0,
        status: item.status || item.Status || "On-Time",
      }));
    } catch (error) {
      console.error("Detailed SLA Service Error:", error);
      throw error;
    }
  },

  getDashboardSummary: async (from, to) => {
    try {
      const response = await api.get(`${Admin_Seller_URL}/summary`, {
        params: { from, to },
      });
      return response.data;
    } catch (error) {
      console.error("Summary Fetch Error:", error);
      throw error;
    }
  },

  getCategoryPerformance: async (from, to) => {
    try {
      const response = await api.get(
        `${Admin_Seller_URL}/category-performance`,
        {
          params: { from, to },
        },
      );
      return response.data;
    } catch (error) {
      console.error("Category Performance Fetch Error:", error);
      throw error;
    }
  },
  /**
   * 2. UTILITY & UI LOGIC METHODS
   */
  getStatusStyle: (status) => {
    const s = status?.toLowerCase();
    if (s === "delivered")
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    if (s === "shipped") return "bg-blue-100 text-blue-700 border-blue-200";
    if (s === "pending" || s === "processing")
      return "bg-amber-100 text-amber-700 border-amber-200";
    if (s === "cancelled" || s === "returned")
      return "bg-rose-100 text-rose-700 border-rose-200";
    return "bg-slate-100 text-slate-600 border-slate-200";
  },

  getQuickRangeDates: (type) => {
    const today = new Date();
    let fromDate = new Date();
    if (type === "7days") fromDate.setDate(today.getDate() - 7);
    else if (type === "30days") fromDate.setDate(today.getDate() - 30);
    else if (type === "thisMonth")
      fromDate = new Date(today.getFullYear(), today.getMonth(), 1);

    return {
      from: fromDate.toISOString().split("T")[0],
      to: today.toISOString().split("T")[0],
    };
  },
};
