import PropTypes from 'prop-types';
import { ShoppingBag } from 'lucide-react';
import { useSelector } from 'react-redux';

const ProductCard = ({ product, onCardClick, onAddToCart }) => {
    const { userData } = useSelector((state) => state.auth);
    const canAddToCart = ["Seller", "Customer"].includes(userData?.role);

    return (
        <div 
            onClick={onCardClick} 
            // 1. ADDED: flex flex-col h-full
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden group hover:shadow-xl transition-all cursor-pointer flex flex-col h-full"
        >
            {/* 2. ADDED: shrink-0 so the image height never squishes */}
            <div className="h-64 bg-slate-100 relative shrink-0">
                <img
                    src={product.imageUrl || '/placeholder.png'}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
            </div>
            
            {/* 3. ADDED: flex flex-col flex-1 */}
            <div className="p-6 flex flex-col flex-1">
                
                {/* 4. ADDED: line-clamp-2 to limit name to 2 lines max */}
                <h3 
                    className="text-slate-900 font-bold text-lg mb-4 line-clamp-2"
                    title={product.name} // Shows full name on hover if truncated
                >
                    {product.name}
                </h3>
                
                {/* 5. ADDED: mt-auto to push this block firmly to the bottom */}
                <div className="flex justify-between items-center mt-auto">
                    <span className="text-xl font-black text-slate-900">₹{product.price}</span>
                    {canAddToCart && (
                        <button
                            disabled={product.status !== 'Active'}
                            onClick={(e) => {
                                e.stopPropagation();
                                onAddToCart(product);
                            }}
                            className={`p-3 rounded-xl transition-all ${product.status === 'Active'
                                    ? 'bg-slate-900 text-white hover:bg-blue-600'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                                }`}
                        >
                            <ShoppingBag className="size-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

ProductCard.propTypes = {
    product: PropTypes.shape({
        imageUrl: PropTypes.string,
        name: PropTypes.string.isRequired,
        price: PropTypes.number.isRequired,
        status: PropTypes.string.isRequired,
    }).isRequired,
    onCardClick: PropTypes.func.isRequired,
    onAddToCart: PropTypes.func.isRequired,
};

export default ProductCard;