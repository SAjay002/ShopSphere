import api from '../configs/api';

const fetchCategoriesApi = async () => {
    const { data } = await api.get('/categories/GetAllCategory');
    return data;
};

const fetchCategoryByIdApi = async (id) => {
    const { data } = await api.get(`/categories/GetCategoryById/${id}`);
    return data;
};

const addCategoryApi = async (categoryData) => {
    const { data } = await api.post('/categories/AddCategory', categoryData);
    return data;
};

const updateCategoryApi = async (id, categoryData) => {
    const { data } = await api.put(`/categories/UpdateCategory/${id}`, categoryData);
    return data;
};

const deleteCategoryApi = async (id) => {
    const { data } = await api.delete(`/categories/DeleteCategory/${id}`);
    return data;
};


const fetchProductsByCategoryApi = async (categoryId) => {
    const { data } = await api.get(`/categories/ProductsUnderCategory/${categoryId}`);
    return data;
};

const fetchCategoryHierarchyProductsApi = async (categoryId) => {
    const { data } = await api.get(`/categories/CategoryHierarchyProducts/${categoryId}`);
    return data;
};

const fetchAllProductsApi = async () => {
    const { data } = await api.get('/products/GetAllProducts');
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

export {
    fetchCategoriesApi,
    fetchCategoryByIdApi,
    addCategoryApi,
    updateCategoryApi,
    deleteCategoryApi,
    fetchProductsByCategoryApi,
    fetchCategoryHierarchyProductsApi,
    fetchAllProductsApi,
    searchProductsApi,
    fetchProductsByPriceApi
};