import { useState } from 'react';
import { useError } from './useErrors';
import {updateProductPriceApi} from '../services/productApi'
import { toast } from 'react-hot-toast';

export const usePriceUpdate = (onRefresh) => {

    const { serverError, setServerError, handleAxiosError, clearErrors, fieldErrors, setFieldErrors } = useError();
    const [selectedProductId, setSelectedProductId] = useState('');
    const [newPrice, setNewPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState(null);

    const handlePriceChange = (value) => {
        setNewPrice(value);
        if (serverError) setServerError('');
        if (fieldErrors.price) setFieldErrors(prev => ({ ...prev, price: null }));
        if (status === 'error') setStatus(null);
    };

    const handleUpdate = async () => {
        const newValidationErrors = {};

        if (!selectedProductId) {
            newValidationErrors.product = "Please select a product";
        }

        if (!newPrice) {
            newValidationErrors.price = "Price is required";
        } else if (Number.parseFloat(newPrice) <= 0) {
            newValidationErrors.price = "Price must be > 0";
        }

        if (Object.keys(newValidationErrors).length > 0) {
            setFieldErrors(newValidationErrors);
            setStatus('error');
            toast.error("Please fix the errors before submitting.");
            return;
        }

        setLoading(true);
        setStatus(null);
        clearErrors();

        try {
            await updateProductPriceApi(selectedProductId, Number.parseFloat(newPrice));

            toast.success("Price updated successfully!");
            setStatus('success');
            setNewPrice('');
            setSelectedProductId('');
            onRefresh();
            setTimeout(() => setStatus(null), 3000);
        } catch (err) {
            setStatus('error');
            handleAxiosError(err);
            toast.error("Failed to update price.");
        } finally {
            setLoading(false);
        }
    };

    return {
        selectedProductId,
        setSelectedProductId,
        newPrice,
        loading,
        status,
        fieldErrors,
        serverError,
        handlePriceChange,
        handleUpdate,
        setFieldErrors,
        setStatus,
        clearErrors
    };
};