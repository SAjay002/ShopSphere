import { CheckCircle2, ChevronDown } from 'lucide-react';
import ErrorMsg from '../../ErrorMessage/ErrorMsg';
import PropTypes from 'prop-types';

const PriceUpdateForm = ({
    products,
    selectedProductId,
    setSelectedProductId,
    newPrice,
    loading,
    status,
    fieldErrors, 
    serverError,  
    handlePriceChange,
    handleUpdate,
    setStatus,
    setFieldErrors,
    setServerError
}) => {

    const onSelectChange = (id) => {
        setSelectedProductId(id);
        // 1. Clear field-specific errors for the product
        if (fieldErrors?.product) {
            setFieldErrors(prev => ({ ...prev, product: null }));
        }

        // 2. Clear any general server errors
        if (serverError) {
            setServerError('');
        }
        setStatus(null);
    };

    return (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-[10px] font-black uppercase tracking-widest mb-4">
                Quick Price Update
            </h3>

            {/* Backend/General Error Display */}
            {serverError && (
                <div className="bg-red-50 border border-red-100 p-3 rounded-xl animate-in fade-in slide-in-from-top-1">
                    <p className="text-[10px] text-red-600 font-bold text-center uppercase tracking-tight">
                        {serverError}
                    </p>
                </div>
            )}

            {/* Product Dropdown */}
            <div>
                <div className="relative">
                    <select
                        className="w-full bg-slate-50 p-4 rounded-2xl text-sm font-bold outline-none appearance-none border-2 border-transparent focus:border-blue-500 transition-all cursor-pointer"
                        value={selectedProductId}
                        onChange={(e) => onSelectChange(e.target.value)}
                    >
                        <option value="">Select a Product...</option>
                        {products.map((product) => (
                            <option key={product.productID} value={product.productID}>
                                {product.name} (Current: ₹{product.price})
                            </option>
                        ))}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                </div>
                <ErrorMsg msg={fieldErrors?.product} />
            </div>

            {/* Price Input */}
            <div>
                <div className="relative">
                    <input
                        type="number"
                        placeholder="Enter New Price"
                        className="w-full bg-slate-50 p-4 rounded-2xl text-sm font-bold outline-none border-2 border-transparent focus:border-blue-500 transition-all"
                        value={newPrice}
                        onChange={(e) => handlePriceChange(e.target.value)}
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-slate-300">₹</div>
                </div>
                <ErrorMsg msg={fieldErrors?.price} />
            </div>

            {/* Action Button */}
            <button
                onClick={handleUpdate}
                disabled={loading}
                className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${status === 'success' ? 'bg-green-500 text-white' : 'bg-slate-900 text-white'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
                {loading ? "Processing..." : status === 'success' ? (
                    <><CheckCircle2 className="size-4" /> Updated Successfully</>
                ) : (
                    "Update Price"
                )}
            </button>
        </div>
    );
};
PriceUpdateForm.propTypes = {
    products: PropTypes.arrayOf(
        PropTypes.shape({
            productID: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            name: PropTypes.string.isRequired,
            price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        })
    ).isRequired,
    selectedProductId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    setSelectedProductId: PropTypes.func.isRequired,
    newPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    loading: PropTypes.bool.isRequired,
    status: PropTypes.string,
    fieldErrors: PropTypes.object,
    serverError: PropTypes.string,
    handlePriceChange: PropTypes.func.isRequired,
    handleUpdate: PropTypes.func.isRequired,
    setStatus: PropTypes.func.isRequired,
    setFieldErrors: PropTypes.func.isRequired,
    setServerError: PropTypes.func.isRequired,
};

export default PriceUpdateForm;
