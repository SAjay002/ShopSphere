import { ChevronDown } from 'lucide-react';
import ErrorMsg from '../../ErrorMessage/ErrorMsg';
import PropTypes from 'prop-types';

const ProductAttributeForm = ({
    products,
    selectedProductId,
    setSelectedProductId,
    tempAttr,
    setTempAttr,
    fieldErrors,
    serverError,
    setFieldErrors,
    setServerError,
    editingAttributeId,
    handleCancelEdit,
    handleSaveAttributes,
    loading
}) => {

    const onSelectChange = (id) => {
        setSelectedProductId(id);
        if (fieldErrors?.product) {
            setFieldErrors(prev => ({ ...prev, product: null }));
        }
        if (serverError) {
            setServerError('');
        }
    };
    return (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5 animate-in fade-in duration-500">
            <h3 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 text-slate-400">
                {editingAttributeId ? 'Editing Specification' : 'Quick Add Specification'}
            </h3>

            {serverError && (
                <div className="bg-red-50 border border-red-100 p-3 rounded-xl">
                    <p className="text-[10px] text-red-600 font-bold text-center uppercase">
                        {serverError}
                    </p>
                </div>
            )}

            {/* 1. Product Dropdown */}
            <div className="space-y-1">
                <div className="relative">
                    <select
                        className="w-full bg-slate-50 p-4 rounded-2xl text-sm font-bold outline-none appearance-none border-2 border-transparent focus:border-blue-500 transition-all cursor-pointer"
                        value={selectedProductId}
                        onChange={(e) => onSelectChange(e.target.value)}
                    >
                        <option value="">Select a Product...</option>
                        {products.map((product) => (
                            <option key={product.productID} value={product.productID}>
                                {product.name}
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                </div>
                <ErrorMsg msg={fieldErrors?.product} />
            </div>

            {/* 2. Key & Value Inputs (Fixed Grid) */}
            <div className="space-y-2">
                <div className="grid grid-cols-2 gap-3">
                    <input
                        className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none border border-transparent focus:border-slate-200 transition-all"
                        placeholder="Key"
                        value={tempAttr.name}
                        onChange={(e) => setTempAttr({ ...tempAttr, name: e.target.value })}
                    />
                    <input
                        className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none border border-transparent focus:border-slate-200 transition-all"
                        placeholder="Value"
                        value={tempAttr.value}
                        onChange={(e) => setTempAttr({ ...tempAttr, value: e.target.value })}
                    />
                </div>
                <div className="flex justify-between items-center px-1">
                    <ErrorMsg msg={fieldErrors?.attrName} />
                    <ErrorMsg msg={fieldErrors?.attrValue} />
                </div>
            </div>

            {/* 3. Action Button */}
            <div className="space-y-3">
                <button
                    onClick={handleSaveAttributes}
                    disabled={loading}
                    className={`w-full py-4 rounded-2xl font-black text-xs uppercase transition-all ${editingAttributeId ? 'bg-blue-600 text-white' : 'bg-slate-900 text-white hover:bg-blue-600'}`}
                >
                    {loading ? "Processing..." : editingAttributeId ? "Update Specification" : "Save to Product"}
                </button>

                {editingAttributeId && (
                    <button
                        onClick={handleCancelEdit}
                        className="w-full text-[10px] font-black text-slate-400 uppercase tracking-widest"
                    >
                        Cancel Edit
                    </button>
                )}
            </div>

            {/* 5. Server Error Display */}

        </div>
    );
};

ProductAttributeForm.propTypes = {
    products: PropTypes.arrayOf(
        PropTypes.shape({
            productID: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            name: PropTypes.string.isRequired
        })
    ).isRequired,
    selectedProductId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    setSelectedProductId: PropTypes.func.isRequired,
    tempAttr: PropTypes.shape({
        name: PropTypes.string,
        value: PropTypes.string
    }).isRequired,
    setTempAttr: PropTypes.func.isRequired,
    fieldErrors: PropTypes.object,
    serverError: PropTypes.string,
    setFieldErrors: PropTypes.func.isRequired,
    setServerError: PropTypes.func.isRequired,
    editingAttributeId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    handleCancelEdit: PropTypes.func.isRequired,
    handleSaveAttributes: PropTypes.func.isRequired,
    loading: PropTypes.bool
};

export default ProductAttributeForm;