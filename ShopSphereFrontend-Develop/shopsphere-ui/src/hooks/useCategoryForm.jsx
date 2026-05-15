import { useState } from 'react';
import { addCategoryApi, updateCategoryApi } from '../services/categoryApi';
import { useError } from './useErrors';
import { toast } from 'react-hot-toast'

export const useCategoryForm = (onRefresh) => {
    // initialize with empty strings so it's NEVER undefined
    const [formData, setFormData] = useState({ name: '', parentCategoryId: '' });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);

    const { fieldErrors, setFieldErrors, serverError, setServerError, handleAxiosError, clearErrors } = useError();

    const validate = () => {
        const errors = {};
        if (!formData.name.trim()) {
            errors.name = "Category name is required";
        }
        // Logic check: ensuring parent isn't self (redundant but safe)
        if (editingId && formData.parentCategoryId === editingId) {
            errors.parentCategoryId = "A category cannot be its own parent";
        }

        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        if (fieldErrors[field]) setFieldErrors(prev => ({ ...prev, [field]: null }));
        if (serverError) setServerError('');
    };

    const startEdit = (cat) => {
        setEditingId(cat.categoryId);
        setFormData({
            name: cat.name,
            parentCategoryId: cat.parentCategoryId || ''
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({ name: '', parentCategoryId: '' });
        clearErrors();
    };

    const handleSave = async () => {
        if (!validate()) return;

        setLoading(true);
        try {
            let cleanParentId = formData.parentCategoryId || null;
            if (cleanParentId === '00000000-0000-0000-0000-000000000000') cleanParentId = null;

            const payload = { name: formData.name, parentCategoryId: cleanParentId };

            if (editingId) {
                await updateCategoryApi(editingId, payload);
                toast.success("Category updated!");
            } else {
                await addCategoryApi(payload);
                toast.success("Category added!");
            }

            resetForm();
            onRefresh();
        } catch (err) {
            // 1. Let your hook handle specific field errors (like 400 Bad Request maps)
            handleAxiosError(err);

            const errorMessage = err.response?.data?.response?.message 
                          || err.response?.data?.Response?.message 
                          || err.response?.data?.message 
                          || "Failed to save category";

            setServerError(errorMessage);

            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Return the object explicitly
    return {
        formData, editingId, loading, handleChange,
        resetForm, handleSave, fieldErrors, serverError, startEdit
    };
};