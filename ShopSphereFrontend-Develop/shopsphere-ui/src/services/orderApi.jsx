import api from "../configs/api";

async function placeOrderApi() {
  try {
    const { data } = await api.post("/order");
    return data;
  } catch (error) {
    console.error(error.message);
  }
}

async function updatePaymentStatusApi(orderId, status) {
  const { data } = await api.put(
    `order/${orderId}/payment`,
    { paymentStatus: status }, // This matches your UpdatePaymentDto
  );
  return data;
}

async function getAllPayments() {
  try {
    const {data}=await api.get("/Order/all-payments");
    return data;
  } catch (error) {
    console.log(error.message);
    
  }
}
async function getAllOrdersApi() {
  try {
    const { data } = await api.get("/order");
    return data;
  } catch (error) {
    console.error(error.message);
  }
}

async function getMyOrders() {
  try {
    const { data } = await api.get("/Order/my-orders");
    return data; // Returns List<OrderResponseDto>
  } catch (error) {
    console.error("Fetch My Orders Error:", error.message);
    throw error;
  }
}

async function getOrderItemDisputes(orderItemId) {
  try {
    const { data } = await api.get(`/orders/${orderItemId}/disputes`);
    return data;
  } catch (error) {
    // If 404, no dispute exists yet. We return null so the UI logic continues.
    if (error.response && error.response.status === 404) return null;
    console.error(
      `Dispute check failed for item ${orderItemId}:`,
      error.message,
    );
    return null;
  }
}

async function cancelOrderApi(orderId, customerId) {
  try {
    // Note: Adjusting to match your backend PUT /ShopSphere/orders/{orderId}/cancel
    const { data } = await api.put(`/orders/${orderId}/cancel`, {
      customerId,
    });
    return data;
  } catch (error) {
    console.error("Cancellation API Error:", error.message);
    throw error;
  }
}

export {
  placeOrderApi,
  updatePaymentStatusApi,
  getAllOrdersApi,
  getMyOrders,
  getOrderItemDisputes,
  cancelOrderApi,
  getAllPayments
};
