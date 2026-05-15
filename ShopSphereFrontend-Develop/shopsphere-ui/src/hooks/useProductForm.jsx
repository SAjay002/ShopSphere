import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useError } from './useErrors';
import { addProductApi, updateProductApi } from '../services/productApi';
import { toast } from 'react-hot-toast';

export const useProductForm = (onRefresh) => {
    const [editingProduct, setEditingProduct] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const { serverError, setServerError, fieldErrors, setFieldErrors, handleAxiosError, clearErrors } = useError();
    const { sellerId } = useSelector((state) => state.auth);
    const [formData, setFormData] = useState({
        name: '', price: '', categoryID: '', sellerID: sellerId, sku: '', imageUrl: '', status: 'Inactive'
    });

    const validate = () => {
        const newErrors = {};
        if (!formData.categoryID) newErrors.categoryID = "Please select a category";
        if (!formData.sku.trim()) newErrors.sku = "SKU is required";
        if (!formData.name.trim()) newErrors.name = "Product name is required.";
        if (!formData.price) newErrors.price = "Price is required";

        // Updated Price Validation
        const numericPrice = Number.parseFloat(formData.price);
        if (!formData.price) {
            newErrors.price = "Price is required";
        } else if (Number.isNaN(numericPrice) || numericPrice <= 0) {
            newErrors.price = "Price must be greater than zero";
        }

        setFieldErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: null }));
        if (serverError) setServerError('');
    };

    const resetForm = () => {
        setEditingProduct(null);
        setFormData({ name: '', price: '', categoryID: '', sku: '', imageUrl: '', sellerID: sellerId, status: 'Inactive' });
        clearErrors();
    };

    const handleCreateOrUpdate = async () => {
        if (!validate()) return;
        try {
            const payload = { ...formData, price: Number.parseFloat(formData.price) };
            if (editingProduct) {
                await updateProductApi(editingProduct.productID, payload);
                toast.success("Product updated successfully!"); // 3. Success Toast
            } else {
                await addProductApi(payload);
                toast.success("Product added successfully!"); // 3. Success Toast
            }

            onRefresh(true);
            resetForm();
        }
        catch (err) {
            // 1. Keep your existing handler for field-specific errors
            handleAxiosError(err);

            // 2. Dig into that nested C# API response wrapper we found earlier
            const errorMessage = err.response?.data?.response?.message
                || err.response?.data?.Response?.message
                || err.response?.data?.message
                || "An error occurred while saving.";

            // 3. Set it to state so your <ErrorMsg /> component can display it in the form
            setServerError(errorMessage);

            // 4. Show the toast popup!
            toast.error(typeof errorMessage === 'string' ? errorMessage : "Duplicate SKU or server error.");
        }
        finally {
            setIsUploading(false);
        }
    };

    return {
        formData, setFormData, errors: fieldErrors, serverError, isUploading, setIsUploading,
        editingProduct, setEditingProduct, handleChange, resetForm, handleCreateOrUpdate,
        handleAxiosError
    };
};