import { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  fetchInventoryApi, createInventoryApi, 
  updateThresholdApi, adjustStockApi 
} from '../services/inventoryApi';

export const useInventory = (sellerID, onGlobalRefresh, page = 0, size = 8) => {
  const [allInventory, setAllInventory] = useState([]); // Store full dataset
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [localEdit, setLocalEdit] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!sellerID) return;
    setLoading(true);
    try {
      const result = await fetchInventoryApi(sellerID);
      if (result.success) {
        // Ensure we always have an array
        setAllInventory(Array.isArray(result.data) ? result.data : [result.data]);
      }
    } catch (err) {
      console.error("Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [sellerID]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // --- FRONTEND PAGINATION LOGIC ---
  // This slices the full list based on the current page and size
  const paginatedInventory = useMemo(() => {
    const start = page * size;
    const end = start + size;
    return allInventory.slice(start, end);
  }, [allInventory, page, size]);

  const totalCount = allInventory.length;

  const addProduct = async (payload) => {
    try {
      await createInventoryApi(payload);
      await loadData();
      if (onGlobalRefresh) await onGlobalRefresh();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const syncUpdate = async (item) => {
    const edit = localEdit[item.inventoryId];
    if (!edit) return { success: true };

    setIsLoading(true);
    try {
      if (edit.threshold !== item.reorderThreshold) {
        await updateThresholdApi(item.inventoryId, edit.threshold);
      }
      if (edit.stock !== item.availableQuantity) {
        const delta = edit.stock - item.availableQuantity;
        await adjustStockApi(item.inventoryId, delta);
      }
      
      setLocalEdit(prev => {
        const next = { ...prev };
        delete next[item.inventoryId];
        return next;
      });
      setEditingId(null);
      await loadData();
      if (onGlobalRefresh) await onGlobalRefresh();
      return { success: true };
    } catch (err) {
      console.error("Update failed:", err);
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  const updateLocalField = (id, field, value) => {
    setLocalEdit(prev => ({
      ...prev,
      [id]: { 
        ...(prev[id] || { 
            // Fallback uses allInventory to ensure we find the item even if it's not on the current page slice
            stock: allInventory.find(i => i.inventoryId === id)?.availableQuantity || 0, 
            threshold: allInventory.find(i => i.inventoryId === id)?.reorderThreshold || 0 
        }),
        [field]: value 
      }
    }));
  };

  const bulkUpdate = async (prodId, newStock, newThreshold) => {
    const targetItem = allInventory.find(i => 
      (i.productId || i.productID)?.toString().toLowerCase() === prodId?.toString().toLowerCase()
    );

    if (!targetItem) return { success: false, error: "Item not found" };

    setIsLoading(true);
    try {
      if (newThreshold !== targetItem.reorderThreshold) {
        await updateThresholdApi(targetItem.inventoryId, newThreshold);
      }
      if (newStock !== targetItem.availableQuantity) {
        const delta = newStock - targetItem.availableQuantity;
        await adjustStockApi(targetItem.inventoryId, delta);
      }

      await loadData();
      if (onGlobalRefresh) await onGlobalRefresh();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    } finally {
      setIsLoading(false);
    }
  };

  return {
    inventory: paginatedInventory, // View receives the sliced list
    totalCount, // Exported for pagination UI
    loading,
    isLoading,
    editingId,
    setEditingId,
    localEdit,
    updateLocalField,
    addProduct,
    syncUpdate,
    bulkUpdate,
    refresh: loadData
  };
};