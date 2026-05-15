import api from '../configs/api';

const addProductApi = async (productData) => {

    const { data } = await api.post('/products/AddProduct', productData);
    return data;
}

const updateProductApi = async (id, productData) => {
   const { data } = await api.put(`/products/UpdateProduct/${id}`, productData);
    return data;
}

const deleteProductApi = async (id) => {
    const { data } = await api.delete(`/products/DeleteProduct/${id}`);
    return data;
};

const uploadImageApi = async (formData) => {
    const { data } = await api.post('/products/UploadProductImage', formData);
    return data;
};

const fetchSellerProductsApi = async (sellerId) => {
    const { data } = await api.get(`/products/seller/ProductsWithAttributes/${sellerId}`);
    return data;
};

const updateProductPriceApi = async (id, newPrice) => {
    const { data } = await api.patch(`/products/UpdateProductPrice/${id}`, { 
        newPrice: newPrice 
    });
    return data;
};

const fetchCategoriesApi = async () => {
    const { data } = await api.get('/categories/GetAllCategory');
    return data;
};

const fetchAllProductsApi = async () => {
    const { data } = await api.get('/products/GetAllProducts');
    return data;
};

const fetchProductsByCategoryApi = async (categoryId) => {
    const { data } = await api.get(`/categories/ProductsUnderCategory/${categoryId}`);
    return data;
};

const searchProductsApi = async (searchTerm) => {
    const { data } = await api.get(`/products/SearchProduct?name=${encodeURIComponent(searchTerm)}`);
    return data;
};

const fetchProductsByPriceApi = async (min, max) => {
    const { data } = await api.get(`/products/PriceRange?min=${min}&max=${max}`);
    return data;
};

export { addProductApi, updateProductApi, deleteProductApi, uploadImageApi, fetchSellerProductsApi, updateProductPriceApi,fetchCategoriesApi, fetchProductsByCategoryApi, fetchAllProductsApi, searchProductsApi, fetchProductsByPriceApi }