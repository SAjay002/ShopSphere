import { useState, useEffect, useMemo } from 'react';
import PropTypes from 'prop-types';
import CategoryForm from '../../../components/CategoryComponents/CategoryForm';
import CategoryTable from '../../../components/CategoryComponents/CategoryTable';
import { useCategoryForm } from '../../../hooks/useCategoryForm';
import { fetchCategoriesApi, deleteCategoryApi } from '../../../services/categoryApi';
import {toast} from 'react-hot-toast';
const CategoryManagement = ({ allSellers = [], globalProducts = [] }) => {
    const [categories, setCategories] = useState([]);
    const [fetchLoading, setFetchLoading] = useState(false);

    const loadData = async () => {
        setFetchLoading(true);
        try {
            const response = await fetchCategoriesApi();
            // Some backends wrap in .data.data, some just .data
            const items = response.data?.data || response.data || [];
            setCategories(items);
        } catch (err) {
            console.error(err);
        } finally {
            setFetchLoading(false);
        }
    };

    const form = useCategoryForm(loadData);

    useEffect(() => { loadData(); }, []);

    const handleDeleteWithCheck = async (id) => {
        if (!globalThis.confirm("Delete this category? It will disappear from the terminal.")) return;

        try {
            if (form.editingId === id) {
                form.resetForm();
            }
            await deleteCategoryApi(id);

            toast.success("Category cleared from database!");
            loadData();
        } catch (err) {
            const errorMessage = err.response?.data?.response?.message 
                      || err.response?.data?.Response?.message 
                      || err.response?.data?.message 
                      || "Failed to delete category";
            toast.error(errorMessage);
        }
    };

    const { mapped, unmapped } = useMemo(() => {
        const m = [];
        const u = [];

        categories.forEach(cat => {
            const catName = cat.name || "";
            const catId = cat.categoryId;
            let parentName = null;
            if (cat.parentCategoryId) {
                const parentCat = categories.find(c => c.categoryId === cat.parentCategoryId);
                if (parentCat) parentName = parentCat.name;
            }


            const isFocus = allSellers.some(s => {
                const focus = s.categoryFocus || s.CategoryFocus || "";
                return focus.trim().toLowerCase() === catName.trim().toLowerCase();
            });


            const hasProducts = globalProducts.some(p => {
                const idMatch = p.categoryID?.toLowerCase() === catId?.toLowerCase() ||
                    p.categoryId?.toLowerCase() === catId?.toLowerCase();
                const nameMatch = p.category?.trim() === catName.trim();

                return idMatch || nameMatch;
            });

            if (isFocus || hasProducts) {
                m.push({
                    ...cat,
                    parentName, 
                    lockReason: isFocus ? "Seller Focus" : "Active Products"
                });
            } else {
                u.push({
                    ...cat,
                    parentName, 
                });
            }
        });

        return { mapped: m, unmapped: u };
    }, [categories, allSellers, globalProducts]);

    // Drop this right before the return statement!
    console.log("Categories Data:", categories);
    console.log("Store/Seller Data:", allSellers);


    return (
        <div className="flex flex-col gap-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <CategoryForm
                    formData={form.formData}
                    editingId={form.editingId}
                    loading={form.loading}
                    categories={categories}
                    handleChange={form.handleChange}
                    handleSave={form.handleSave}
                    resetForm={form.resetForm}
                    fieldErrors={form.fieldErrors}
                    serverError={form.serverError}
                    
                />

                <CategoryTable
                    title="Draft / Editable"
                    categories={unmapped}
                    loading={fetchLoading}
                    showActions={true}
                    onEdit={form.startEdit}
                    onRefresh={loadData}
                    onDelete={handleDeleteWithCheck}
                />
            </div>

            <div className="w-full">
                <CategoryTable
                    title="Active / Protected (Locked)"
                    categories={mapped}
                    loading={fetchLoading}
                    showActions={false}
                    onRefresh={loadData}
                />
            </div>
        </div>

    )
};

CategoryManagement.propTypes = {
    allSellers: PropTypes.array,
    globalProducts: PropTypes.array,
};

export default CategoryManagement;