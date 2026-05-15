import React, { useEffect, useState, useCallback } from 'react';
import {
  Trash2, Plus, Minus, ShoppingBag, Package,
  Shield, Store, MoveRight, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import OrderSuccessModal from '../../components/OrderSuccessModal.jsx';
import {
  deleteProductFromCartApi,
  clearCartApi,
  addToCartApi,
  getAllCartsApi,
  getProductByIdApi
} from '../../services/cartApi.jsx';
import {  placeOrderApi } from '../../services/orderApi.jsx';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.auth);

  // --- 1. Fetch & Map Data ---
  const fetchCartData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllCartsApi();
      
      if (!data || !data.items || data.items.length === 0) {
        setCartItems([]);
        return;
      }

      // We have product IDs, now we need the full details for the UI
      const detailedProducts = await Promise.all(
        data.items.map(async (item) => {
          const {data} = await getProductByIdApi(item.productId);
          
          
          if (!data) return null;
          return {
            ...data,
            quantity: item.quantity, // Use quantity from Cart, not Product DB
            productId: item.productId // Use for deletion keying
          };
        })
      );

      setCartItems(detailedProducts.filter(p => p !== null));
    } catch (error) {
      console.error("Cart Loading Error:", error);
      // Only show error if it's not a 404/Empty cart
      if(error.response?.status !== 404) toast.error("Could not load cart");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCartData();
  }, [fetchCartData]);

  // --- 2. Update Quantity ---
  const updateQuantity = async (productId, currentQty, newQty) => {
    if (newQty < 1) return;
    // console.log(productId);
    
    // Calculate the delta (difference) because your Backend AddToCart does: existingItem.Quantity += item.Quantity
    const delta = newQty - currentQty;

    try {
      // Optimistic UI update
      setCartItems(prev => prev.map(item => 
        item.productId === productId ? { ...item, quantity: newQty } : item
      ));
      
      await addToCartApi([{productId: productId, quantity: delta }]);
    } catch (error) {
      toast.error("Failed to update quantity");
      fetchCartData(); // Rollback
    }
  };

  // --- 3. Delete Product ---
  const handleDelete = async (productId) => {
    try {
      await deleteProductFromCartApi(productId);
      setCartItems(prev => prev.filter(item => item.productId !== productId));
      toast.success("Item removed");
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  // --- 4. Clear Cart ---
  const handleClear = async () => {
    if (!window.confirm("Empty your entire cart?")) return;
    try {
      await clearCartApi(userData.userId);
      setCartItems([]);
      toast.success("Cart cleared");
    } catch (error) {
      toast.error("Failed to clear cart");
    }
  };

  // --- 5. Checkout ---
const handleCheckout = () => {
  
  navigate('/checkout', { state: { subtotal } });
};

  const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-indigo-600 size-10" />
    </div>
  );

  return (
    <div className='container mx-auto max-w-7xl px-4 py-8 bg-slate-50 min-h-screen font-sans relative'>
      {showSuccessModal && (
        <OrderSuccessModal onClose={() => { setShowSuccessModal(false); setCartItems([]); navigate('/products'); }} total={subtotal} />
      )}

      {/* Header */}
      <div className='mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-8'>
        <div className='space-y-2'>
          <h1 className='text-3xl font-black tracking-tight text-slate-900 uppercase'>Your Shopping Cart</h1>
          <p className='text-slate-500 font-medium'>{cartItems.length} items ready to ship</p>
        </div>

        {cartItems.length > 0 && (
          <button onClick={handleClear} className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-red-500 hover:bg-red-50 px-4 py-2 rounded-xl transition-all">
            <Trash2 className="size-4" /> Clear Entire Cart
          </button>
        )}
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[2rem] border-2 border-dashed border-slate-200 shadow-sm">
          <ShoppingBag className="size-16 mx-auto text-slate-200 mb-4" />
          <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <button onClick={() => navigate('/products')} className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform">
            Start Shopping
          </button>
        </div>
      ) : (
        <div className='flex flex-col gap-8 lg:flex-row'>
          {/* List */}
          <div className='flex-1 space-y-4'>
            {cartItems.map(item => (
              <div key={item.productId} className='bg-white border border-slate-200 rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-md transition-shadow'>
                <div className='flex flex-col sm:flex-row'>
                  <div className='relative h-44 w-full sm:w-44 bg-slate-50 p-2'>
                    <img src={item.imageUrl || "https://via.placeholder.com/500"} alt={item.name} className='h-full w-full object-cover rounded-xl shadow-inner' />
                  </div>
                  <div className='flex-1 p-6'>
                    <div className='flex items-start justify-between'>
                      <div>
                        <h3 className='text-slate-900 text-lg font-black tracking-tight leading-tight'>{item.name}</h3>
                        <p className='text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1'>SKU: {item.sku}</p>
                      </div>
                      <button onClick={() => handleDelete(item.productId)} className='text-slate-300 hover:text-red-500 p-2 transition-all'>
                        <Trash2 className='size-5' />
                      </button>
                    </div>

                    <div className='mt-8 flex items-center justify-between'>
                      <div className='flex items-center gap-4 bg-slate-50 border border-slate-100 rounded-2xl p-1.5'>
                        <button onClick={() => updateQuantity(item.productID, item.quantity, item.quantity - 1)} className='size-9 flex items-center justify-center bg-white border border-slate-200 rounded-xl shadow-sm hover:text-indigo-600 active:scale-90'><Minus className='size-4' /></button>
                        <span className='w-8 text-center text-sm font-black text-slate-900'>{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productID, item.quantity, item.quantity + 1)} className='size-9 flex items-center justify-center bg-white border border-slate-200 rounded-xl shadow-sm hover:text-indigo-600 active:scale-90'><Plus className='size-4' /></button>
                      </div>
                      <div className='text-end'>
                        <p className='text-2xl font-black text-slate-900'>₹{(item.price * item.quantity).toFixed(2)}</p>
                        <p className='text-[10px] text-slate-400 font-bold uppercase tracking-tighter'>₹{item.price} / unit</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className='w-full space-y-4 lg:w-96'>
            <div className='sticky top-4 bg-white border border-slate-200 rounded-[2rem] shadow-xl shadow-slate-200/40 p-8'>
              <h2 className='text-xl font-black text-slate-900 mb-8 uppercase tracking-tight'>Order Summary</h2>
              <div className='space-y-5'>
                <div className='flex justify-between text-xs font-bold uppercase tracking-widest'>
                  <span className='text-slate-400'>Subtotal</span>
                  <span className='text-slate-900'>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className='flex justify-between text-xs font-bold uppercase tracking-widest text-emerald-500'>
                  <span>Shipping</span>
                  <span className='font-black tracking-tighter'>FREE</span>
                </div>
                <div className='pt-6 border-t border-slate-100 flex items-center justify-between'>
                  <span className='text-sm font-black text-slate-900 uppercase'>Total</span>
                  <p className='text-3xl font-black text-indigo-600 tracking-tighter'>₹{subtotal.toFixed(2)}</p>
                </div>
                <button
                  disabled={isPlacingOrder}
                  onClick={handleCheckout}
                  className='mt-8 w-full bg-slate-900 text-white py-5 rounded-[1.25rem] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-slate-800 transition-all active:scale-95 disabled:bg-slate-700'
                >
                  {isPlacingOrder ? <Loader2 className='size-5 animate-spin' /> : <ShoppingBag className='size-5' />}
                  {isPlacingOrder ? "Processing..." : "Secure Checkout"}
                </button>
              </div>
            </div>
            <Link to='/products' className='w-full flex items-center justify-center gap-2 py-4 text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-indigo-600'>
              <Store className='size-4' /> Continue Browsing <MoveRight className='size-4' />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}