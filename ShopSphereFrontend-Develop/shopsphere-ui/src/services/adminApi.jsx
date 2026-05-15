import api from '../configs/api';

/**
 * Fetches sellers with a specific compliance status
 * @param {string} status - 'Pending', 'Approved', 'Suspended'
 */
export const fetchSellersByStatus = async (status) => {
  const endpoint = status === 'Pending' ? '/Sellers/pending' : '/Sellers';
  const response = await api.get(endpoint);
  
  const rawData = response.data.data;

  // Normalize the data here so the Hook doesn't have to guess
  if (status === 'Pending') {
    console.log(`Raw pending seller data:`, rawData);
    return rawData || []; 
  } else {
    // For 'All', 'Approved', 'Suspended', the data is usually in .items
    console.log(`Raw seller data for status "${status}":`, rawData);
    const items = rawData?.items || [];
    return items.map(seller => ({
      ...seller,
      // If the API uses 'name' instead of 'sellerName' for approved sellers:
      sellerName: seller.sellerName || seller.name || "Unknown Seller",
      email: seller.email || seller.userEmail || "No Email"
    }));
  }
};
/**
 * Updates a seller's administrative details (Status/Store Name)
 */
export const updateSellerAdminStatus = async (sellerId, storeName, complianceStatus) => {
  const response = await api.patch(`/Sellers/${sellerId}/admin`, {
    storeName,
    complianceStatus: Number.parseInt(complianceStatus)
  });
  return response.data;
};

