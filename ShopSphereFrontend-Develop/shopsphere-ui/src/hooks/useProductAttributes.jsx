import { useState } from 'react';
import { addProductAttributeApi, updateProductAttributeApi } from '../services/attributeApi';
import { useError } from './useErrors';
import { toast } from 'react-hot-toast';

export const useProductAttributes = (onRefresh) => {
    const { serverError, setServerError, handleAxiosError, clearErrors, fieldErrors, setFieldErrors } = useError();
    const [selectedProductId, setSelectedProductId] = useState('');
    const [loading, setLoading] = useState(false);
    const [tempAttr, setTempAttr] = useState({ name: '', value: '' });

    const [editingAttributeId, setEditingAttributeId] = useState(null);

    const handleEditInitiate = (productId, attr) => {
        setSelectedProductId(productId);
        setEditingAttributeId(attr.attributeId);
        setTempAttr({ name: attr.name, value: attr.value });
        window.scrollTo({ top: 0, behavior: 'smooth' }); 
    };

    const handleCancelEdit = () => {
        setEditingAttributeId(null);
        setTempAttr({ name: '', value: '' });
        setSelectedProductId('');
        clearErrors();
    };

    const handleSaveAttributes = async () => {
        if (!selectedProductId) {
            setFieldErrors({ product: "Select a product" });
            return;
        }
        if (!tempAttr.name || !tempAttr.value) {
            setServerError("Fill both Key and Value fields");
            return;
        }

        setLoading(true);
        clearErrors();

        try {
            if (editingAttributeId) {
                await updateProductAttributeApi(editingAttributeId, {
                    productId: selectedProductId,
                    name: tempAttr.name,
                    value: tempAttr.value
                });
                toast.success("Updated!")
            } else {
                await addProductAttributeApi({
                    productId: selectedProductId,
                    name: tempAttr.name,
                    value: tempAttr.value
                });
                toast.success("Added!");
            }

            handleCancelEdit(); // Reset everything
            if (onRefresh) onRefresh(true);
        } catch (err) {
            handleAxiosError(err);
        } finally {
            setLoading(false);
        }
    };

    return {
        selectedProductId, setSelectedProductId,
        tempAttr, setTempAttr,
        editingAttributeId, handleEditInitiate, handleCancelEdit,
        loading, fieldErrors, serverError,
        setFieldErrors, setServerError, clearErrors,
        handleSaveAttributes
    };
};