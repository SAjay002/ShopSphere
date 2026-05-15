import api from "../configs/api.jsx"

async function getAllCartsApi() {
    try {
        const { data } = await api.get('/Cart');
        return data;
    } catch (error) {
        console.log(error.message);
    }
}

async function deleteProductFromCartApi(productId) {
    try {
        const { data } = await api.delete(`/Cart/remove?productId=${productId}`);
        return data;
    } catch (error) {
        console.error("Failed to delete item:", error);
        throw error;
    }
}

async function clearCartApi(userId) {
    try {

        const { data } = await api.delete(`/cart/clear/${userId}`);
        return data;
    } catch (error) {
        console.error("Failed to clear cart:", error);
        //   fetchCartData();
    }
}

async function addToCartApi(items) {
    try {
        const { data } = await api.post(`/cart/add`, {
            items
        });
        return data;
    } catch (error) {
        console.error("Failed to add to cart:", error);
    }
}

async function getProductByIdApi(productId) {
    try {
        const {data}=await api.get(`/products/GetProductById/${productId}`)
        return data;
    } catch (error) {
        console.error(error.message);
        
    }
}
export { getAllCartsApi, deleteProductFromCartApi, clearCartApi, addToCartApi,getProductByIdApi };