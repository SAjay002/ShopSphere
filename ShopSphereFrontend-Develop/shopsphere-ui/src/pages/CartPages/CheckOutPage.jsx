import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux"; 
import { Loader2, MapPin, Truck, CheckCircle, Edit3, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import { placeOrderApi } from "../../services/orderApi.jsx";
import { getAllCartsApi, getProductByIdApi } from "../../services/cartApi.jsx";
import OrderSuccessModal from "../../components/OrderSuccessModal";

const CheckoutPage = () => {
  const location = useLocation();
  const navigate = useNavigate(); 
  const { userData } = useSelector((state) => state.auth);
  const subtotal = location.state?.subtotal || 0;
  
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [cartData, setCartData] = useState([]); // Initialized as array
  const [placedOrderId, setPlacedOrderId] = useState(null);

  // Define fetchCartData with useCallback outside of useEffect
  const fetchCartData = useCallback(async () => {
    try {
      const response = await getAllCartsApi();
      const items = response?.items || response?.cartItems || [];
      
      if (items.length === 0) {
        setCartData([]);
        return;
      }

      // Fetch full details for every product in the cart
      const detailedProducts = await Promise.all(
        items.map(async (item) => {
          try {
            const productRes = await getProductByIdApi(item.productId);
            const details = productRes.data || productRes;
            
            if (!details) return null;
            return {
              ...details,
              quantity: item.quantity,
              productId: item.productId
            };
          } catch (err) {
            console.error(`Error fetching product ${item.productId}`, err);
            return null;
          }
        })
      );

      setCartData(detailedProducts.filter(p => p !== null));
    } catch (error) {
      console.error("Cart Loading Error:", error);
      if(error.response?.status !== 404) toast.error("Could not load cart details");
    } 
  }, []);

  useEffect(() => {
    fetchCartData();
  }, [fetchCartData]);

  const handleConfirmOrder = async () => {
    if (!userData?.address) {
      toast.error("Please add a shipping address in your profile first");
      return;
    }

    if (userData?.isVerified !== "True") {
      toast.error("Please verify your account before placing an order");
      return;
    }

    setIsPlacingOrder(true);
    const loadingToast = toast.loading("Finalizing your order...");
    try {
      const response = await placeOrderApi(); 
      setPlacedOrderId(response?.orderId || response?.id); 
      toast.dismiss(loadingToast);
      setShowSuccessModal(true);
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error("Order failed to place");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12 font-sans">
      {showSuccessModal && (
        <OrderSuccessModal 
          onClose={() => navigate('/products')} 
          total={subtotal} 
          address={userData?.address || "Default Address"}
          orderId={placedOrderId}
          items={cartData} // Passing the detailed items array directly
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <MapPin className="text-slate-900" />
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Shipping Address</h2>
          </div>
          
          <div className="bg-white border-2 border-slate-100 rounded-[2rem] p-8 shadow-sm">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-500">Deliver to</p>
                <h4 className="text-lg font-black text-slate-900">{userData?.name || "User"}</h4>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {userData?.address || <span className="text-red-400 italic">No address found.</span>}
                </p>
              </div>
              <button onClick={() => navigate('/profile')} className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all">
                <Edit3 className="size-5" />
              </button>
            </div>
          </div>

          <div className="p-6 bg-slate-900 rounded-[2rem] text-white relative overflow-hidden">
            <Truck className="absolute -right-4 -bottom-4 size-24 text-white/5 -rotate-12" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="size-12 bg-indigo-500 rounded-2xl flex items-center justify-center font-bold">
                <CheckCircle className="size-6" />
              </div>
              <div>
                <h4 className="font-black uppercase text-xs tracking-widest">Payment Method</h4>
                <p className="text-slate-400 text-sm font-medium">Cash on Delivery (COD)</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 h-fit shadow-xl sticky top-8">
          <h3 className="text-xl font-black text-slate-900 mb-8 uppercase tracking-tight">Order Summary</h3>
          <div className="space-y-4 mb-8 text-xs font-bold uppercase tracking-widest">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span className="text-slate-900">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-emerald-500">
              <span>Shipping</span>
              <span>FREE</span>
            </div>
            <div className="flex justify-between items-center text-3xl font-black text-slate-900 border-t pt-6">
              <span className="text-sm tracking-tighter">Total</span>
              <span className="text-indigo-600 tracking-tighter">₹{subtotal.toFixed(2)}</span>
            </div>
          </div>
          
          <button 
            disabled={isPlacingOrder || !userData?.address}
            onClick={handleConfirmOrder}
            className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-slate-800 transition-all flex items-center justify-center gap-3 disabled:bg-slate-300"
          >
            {isPlacingOrder ? <Loader2 className="animate-spin size-5" /> : <>Confirm Order <ArrowRight className="size-4" /></>}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;