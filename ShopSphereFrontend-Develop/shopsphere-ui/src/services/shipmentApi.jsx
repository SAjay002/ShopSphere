import api from "../configs/api";


 const createShipmentApi = async (orderId) => {
    try {
        const {data} = await api.post(`/Shipment/${orderId}`);
        return data;
    } catch (error) {
        throw error.response?.data?.Message || "Failed to create shipment";
    }
};


 const updateShipmentStatusApi = async (orderId, status) => {
    try {
        const {data} = await api.put(`/Shipment/${orderId}/status`, {status});
        return data;
    } catch (error) {
        throw error.response?.data?.Message || "Failed to update status";
    }
}

export {createShipmentApi,updateShipmentStatusApi}