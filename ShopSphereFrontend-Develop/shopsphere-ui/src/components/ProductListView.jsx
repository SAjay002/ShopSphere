import { useState, useEffect } from 'react';
import ProductTable from './ProductComponents/SellerProductsDashboard/ProductTable';
import ProductForm from './ProductComponents/SellerProductsDashboard/ProductForm'
import PriceUpdateForm from './ProductComponents/SellerProductsDashboard/PriceUpdateForm'
import { useProductForm } from '../hooks/useProductForm';
import { usePriceUpdate } from '../hooks/usePriceUpdate';
import { fetchCategoriesApi } from '../services/categoryApi';
import { uploadImageApi, deleteProductApi } from '../services/productApi';
import { toast } from 'react-hot-toast';
import PropTypes from 'prop-types';

const ProductListView = ({ products, onRefresh, sellerData }) => {
  const [categories, setCategories] = useState([]);
  const form = useProductForm(onRefresh);
  const priceUpdate = usePriceUpdate(onRefresh);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetchCategoriesApi();
        setCategories(response.data || []);
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    };
    fetchCategories();
  }, []);

  const focusRoot = categories.find(
    c => c.name?.toLowerCase() === sellerData?.categoryFocus?.toLowerCase()
  );
  console.log(sellerData?.categoryFocus?.toLowerCase());

  const children = focusRoot
    ? categories.filter(c => c.parentCategoryId === focusRoot.categoryId)
    : [];

  const combinedCategories = focusRoot ? [focusRoot, ...children] : children;

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('file', file);
    form.setIsUploading(true);

    try {
      const response = await uploadImageApi(uploadData);
      form.handleChange('imageUrl', response.data.imageUrl);
    } catch (err) {
      form.handleAxiosError(err);
    } finally {
      form.setIsUploading(false);
    }
  };

  const handleEditRequest = (p) => {
    form.setEditingProduct(p);
    form.setFormData({
      name: p.name,
      price: p.price,
      categoryID: p.categoryID || p.categoryId,
      sku: p.sku || '',
      imageUrl: p.imageUrl || '',
      sellerID: form.formData.sellerID,
      status: p.status
    });
  };

  const handleDelete = async (id) => {
    if (!globalThis.confirm("Are you sure you want to delete this product?")) {
      toast.info("Deletion cancelled");
      return;
    }
    try {
      await deleteProductApi(id);
      
      // If the deleted product is currently being edited, reset the form to avoid "ghost editing"
      if (form.editingProduct?.productID === id) {
        form.resetForm();
      }


      toast.success("Product deleted successfully!");
      onRefresh(true);
    } catch (err) {
      toast.error("Delete failed: " + (err.response?.data?.message || "Server Error"));
    }
  };

  

  return (
    <div className="p-6 md:p-8 max-w-7xl flex flex-col gap-8 animate-in fade-in duration-500">

      <div className="w-full">
        <ProductTable
          products={products}
          onEdit={handleEditRequest}
          onDelete={handleDelete}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

        <div className="h-full">
          <ProductForm
            {...form}
            categories={combinedCategories}
            handleImageUpload={handleImageUpload}
            onSave={form.handleCreateOrUpdate}
            onCancel={form.resetForm}
          />
        </div>

        <div className="space-y-8">
          <PriceUpdateForm
            products={products}
            {...priceUpdate}
          />
        </div>
      </div>
    </div>
  );
};

ProductListView.propTypes = {
    products: PropTypes.array,
    onRefresh: PropTypes.func.isRequired,
    sellerData: PropTypes.object
  };

export default ProductListView;


