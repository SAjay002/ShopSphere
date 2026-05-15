import { Upload, X } from 'lucide-react';
import ErrorMsg from '../../ErrorMessage/ErrorMsg';
import PropTypes from 'prop-types';

const ProductForm = ({
  formData,
  errors,
  isUploading,
  editingProduct,
  categories,
  handleChange,
  handleImageUpload,
  onSave,
  onCancel,
  serverError
}) => {

  return (
    <div className={`bg-white p-6 rounded-3xl border shadow-sm ${editingProduct ? 'border-blue-500 ring-4 ring-blue-50' : 'border-slate-200'}`}>
      <h3 className="text-[10px] font-black uppercase tracking-widest mb-4">
        {editingProduct ? 'Update Product' : 'Add New Product'}
      </h3>

      <div className="space-y-4">

        {serverError && (
          <div className="bg-red-50 border border-red-200 p-3 rounded-xl">
            <ErrorMsg msg={serverError} />
          </div>
        )}
        {/* Name */}
        <div>
          <input
            className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none"
            placeholder="Product Name"
            value={formData.name}
            onChange={e => handleChange('name', e.target.value)}
          />
          <ErrorMsg msg={errors.name} />
        </div>

        {/* Category */}
        <div>
          <select
            className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none appearance-none"
            value={formData.categoryID}
            onChange={e => handleChange('categoryID', e.target.value)}
          >
            <option value="">Select Category</option>
            {categories.map(cat => (
              <option key={cat.categoryId || cat.id} value={cat.categoryId || cat.id}>{cat.name}</option>
            ))}
          </select>
          <ErrorMsg msg={errors.categoryID} />
        </div>

        {/* Price & SKU */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <input
              className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none"
              placeholder="Price ₹"
              type="number"
              value={formData.price}
              onChange={e => handleChange('price', e.target.value)}
            />
            <ErrorMsg msg={errors.price} />
          </div>
          <div>
            <input
              className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none"
              placeholder="SKU"
              value={formData.sku}
              onChange={e => handleChange('sku', e.target.value)}
            />
            <ErrorMsg msg={errors.sku} />
          </div>
        </div>

        {/* IMAGE UPLOAD & PREVIEW */}
        <div className="relative">
          <label className="w-full bg-slate-100 text-slate-500 p-3 rounded-xl text-xs font-black uppercase flex items-center justify-center gap-2 cursor-pointer hover:bg-slate-200 transition">
            <Upload className="size-4" />
            {isUploading ? "Uploading..." : "Product Image"}
            <input type="file" className="hidden" onChange={handleImageUpload} />
          </label>

          {serverError?.toLowerCase()?.includes('image') && (
            <div className="mt-1">
              <ErrorMsg msg={serverError} />
            </div>
          )}

          {formData.imageUrl && (
            <div className="mt-2 flex items-center gap-2 bg-slate-50 p-2 rounded-xl relative">
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="w-full h-32 object-cover rounded-2xl border-2 border-white shadow-md"
              />
              <button
                type="button"
                onClick={() => handleChange('imageUrl', '')} // THE REMOVE PART
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg hover:bg-red-600 transition"
              >
                <X className="size-3" />
              </button>
            </div>
          )}
        </div>

        <button
          onClick={onSave}
          disabled={isUploading}
          className="w-full bg-slate-900 text-white py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-600 transition"
        >
          {editingProduct ? 'Update Product' : 'Create Product'}
        </button>

        {editingProduct && (
          <button onClick={onCancel} className="w-full text-[10px] font-black text-slate-400 uppercase">Cancel</button>
        )}
      </div>
    </div>
  );
};


 ProductForm.propTypes = {
    formData: PropTypes.object.isRequired,

    errors: PropTypes.object,
    isUploading: PropTypes.bool.isRequired,
    editingProduct: PropTypes.object,

    categories: PropTypes.array,

    // Functions
    handleChange: PropTypes.func.isRequired,
    handleImageUpload: PropTypes.func.isRequired,
    onSave: PropTypes.func.isRequired,
    onCancel: PropTypes.func.isRequired,

    // Error Handling
    serverError: PropTypes.string
  }

export default ProductForm;