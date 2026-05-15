import api from '../configs/api';

const addProductAttributeApi = async (attributeData) => {

    const { data } = await api.post('/ProductAttributes/AddAttribute', attributeData);
    return data;
};

const deleteProductAttributeApi = async (id) => {
    return await api.delete(`/ProductAttributes/DeleteAttribute/${id}`);
};

const updateProductAttributeApi = async (id, data) => {
    return await api.put(`/ProductAttributes/UpdateAttribute/${id}`, data);
};

export { addProductAttributeApi, deleteProductAttributeApi, updateProductAttributeApi }; 