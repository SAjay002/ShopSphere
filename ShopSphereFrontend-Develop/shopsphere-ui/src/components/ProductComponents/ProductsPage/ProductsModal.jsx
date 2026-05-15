import React from 'react';
import PropTypes from 'prop-types';
import { X, ShoppingCart, Tag, ShieldCheck } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const ProductModal = ({ product, onClose, onAddToCart }) => {
  const navigate = useNavigate();
  const { login, userData } = useSelector((state) => state.auth);

  if (!product) return null;

  // Helper logic for Role-Based Access
  const isAuthorizedRole = !login || userData?.role === 'Customer' || userData?.role === 'Seller';

  const handleCartClick = () => {
    if (!login) {
      // Strictly show toast and do nothing else
      toast.error("Please login to add items to your cart", {
        style: {
          borderRadius: '10px',
          background: '#333',
          color: '#fff',
          fontSize: '12px',
          fontWeight: 'bold'
        },
      });
    } else {
      // If logged in as Customer/Seller, execute standard add to cart
      onAddToCart(product);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      />
      
      <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-300">
        
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-md hover:bg-slate-100 transition-colors"
        >
          <X className="size-6 text-slate-900" />
        </button>

        {/* Left: Image Section */}
        <div className="md:w-1/2 bg-slate-50 flex items-center justify-center p-8 border-r border-slate-100">
          <img 
            src={product.imageUrl || 'https://via.placeholder.com/400?text=No+Image'} 
            alt={product.name} 
            className="max-w-full h-auto object-contain rounded-xl drop-shadow-2xl transition-transform hover:scale-105 duration-500"
          />
        </div>

        {/* Right: Info Section */}
        <div className="md:w-1/2 p-8 md:p-12 flex flex-col h-full overflow-y-auto no-scrollbar">
          <div className="flex-1 space-y-6">
            
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${product.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {product.status}
                </span>
                <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">SKU: {product.sku}</span>
              </div>
              <h2 className="text-2xl font-black text-slate-900 leading-tight">
                {product.name}
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-4xl font-black text-blue-600">
                ₹{product.price}
              </span>
              <span className="text-slate-400 font-bold line-through text-lg">
                ₹{(product.price * 1.2).toFixed(0)}
              </span>
            </div>

            <div className="py-6 border-y border-slate-100">
              <h3 className="text-xs font-black text-slate-900 uppercase mb-4 tracking-[0.2em] flex items-center gap-2">
                <Tag className="size-4 text-blue-600" /> Specifications
              </h3>
              
              {product.productAttributes && product.productAttributes.length > 0 ? (
                <div className="grid grid-cols-1 gap-y-4">
                  {product.productAttributes.map((attr) => (
                    <div key={attr.attributeId} className="flex flex-col border-l-2 border-slate-100 pl-4 hover:border-blue-600 transition-colors">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-0.5">
                        {attr.name}
                      </span>
                      <span className="text-sm font-bold text-slate-700 uppercase">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-400 text-sm italic">Standard retail specifications apply.</p>
              )}
            </div>

            <div className="flex items-center gap-4 py-2">
               <div className="flex items-center gap-1.5 text-slate-500">
                  <ShieldCheck className="size-4 text-green-500" />
                  <span className="text-[10px] font-bold uppercase">Authentic Product</span>
               </div>
            </div>

            {/* --- ACTION BUTTON --- */}
            {isAuthorizedRole && (
              <div className="pt-4">
                <button 
                  disabled={product.status !== 'Active'}
                  onClick={handleCartClick}
                  className={`w-full py-4 rounded-2xl font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-slate-200 group ${
                    product.status === 'Active' 
                      ? 'bg-slate-900 text-white hover:bg-blue-600' 
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <ShoppingCart className="size-5 group-hover:scale-110 transition-transform" />
                  {product.status === 'Active' ? 'ADD TO SPHERE CART' : 'OUT OF STOCK'}
                </button>
                {!login && (
                   <p className="text-center text-[10px] font-bold text-slate-400 uppercase mt-2 tracking-widest">
                     Guest users must login to purchase
                   </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

ProductModal.propTypes = {
  product: PropTypes.shape({
    imageUrl: PropTypes.string,
    name: PropTypes.string.isRequired,
    status: PropTypes.string,
    sku: PropTypes.string,
    price: PropTypes.number,
    productAttributes: PropTypes.arrayOf(
      PropTypes.shape({
        attributeId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        name: PropTypes.string,
        value: PropTypes.string,
      })
    ),
  }).isRequired,
  onClose: PropTypes.func.isRequired,
  onAddToCart: PropTypes.func.isRequired,
};

export default ProductModal;