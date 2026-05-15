import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

// Service Imports
import { returnService } from "../../services/ReturnRequest";
import { getMyOrders } from "../../services/orderApi";
import { disputeService } from "../../services/DisputeService";
import { refundService } from "../../services/RefundService";
import { Sidebar } from "../../components/CustomerPage/Sidebar";
import { OrderTable } from "../../components/CustomerPage/OrderTable";
import { ReturnGrid } from "../../components/CustomerPage/ReturnGrid";
import { DisputeTable } from "../../components/CustomerPage/DisputeTable";
import { RefundTable } from "../../components/CustomerPage/RefundTable";
import SellerStatusCard from "../../components/SellerStatusCard"; 
import { useSellerAccount } from '../../hooks/useSellerAccount';
import { useProductRating } from '../../hooks/useProductRating'; 

// Modal Imports
import { OrderDetailsModal } from "../../components/CustomerPage/modals/OrderDetailsModal";
import { ReturnFormModal } from "../../components/CustomerPage/modals/ReturnFormModal";
import { ReturnDetailsModal } from "../../components/CustomerPage/modals/ReturnDetailsModal";
import { RatingModal } from "../../components/CustomerPage/modals/RatingModal";
import { DisputeModal } from "../../components/CustomerPage/modals/DisputeModal";
import { DisputeDetailsModal } from "../../components/CustomerPage/modals/DisputeDetailsModal";

const CustomerDashboard = () => {
  const navigate = useNavigate();

  // --- STATES ---
  const [refunds, setRefunds] = useState([]);
  const [activeTab, setActiveTab] = useState("purchases");
  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [disputes, setDisputes] = useState([]);
  const [selectedDispute, setSelectedDispute] = useState(null);

  // --- MODAL STATES ---
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedReturnDetail, setSelectedReturnDetail] = useState(null);
  const [showReturnForm, setShowReturnForm] = useState(false);
  const [showDisputeModal, setShowDisputeModal] = useState(false);
  const [disputeTarget, setDisputeTarget] = useState(null);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [returnReason, setReturnReason] = useState("Damaged");

  const { userData } = useSelector((state) => state.auth);
  const currentUserId = userData?.userId || userData?.id;

  const isReturnable = (status) => status?.toLowerCase() === "delivered";
  const isCancellable = (status) => ["pending", "processing", "confirmed"].includes(status?.toLowerCase());
  const isCancelled = (status) => status?.toLowerCase() === "cancelled";
  
  const {
    sellerStatus,
    isModalOpen,
    setIsModalOpen,
    isLoading,
    applyForSellerAccount,
    switchToSellerConsole,
  } = useSellerAccount(userData);

  const loadData = async () => {
    if (!currentUserId) return;
    try {
      setLoading(true);
      const [orderData, returnsData, disputeData, refundData] = await Promise.all([
        getMyOrders(),
        returnService.getByCustomer(currentUserId),
        disputeService.getDisputesByCustomer(currentUserId),
        refundService.getRefundsByCustomer(currentUserId),
      ]);

      setOrders(Array.isArray(orderData) ? [...orderData].sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0)) : []);
      
      const formattedDisputes = Array.isArray(disputeData) ? disputeData : [];
      const disputedItemIds = new Set(formattedDisputes.map((d) => d.orderItemId));
      
      setDisputes([...formattedDisputes].sort((a, b) => new Date(b.orderDate || 0) - new Date(a.orderDate || 0)));

      if (Array.isArray(returnsData)) {
        setReturnRequests(returnsData.map(ret => ({ ...ret, hasDispute: disputedItemIds.has(ret.orderItemId) }))
          .sort((a, b) => new Date(b.requestedDate) - new Date(a.requestedDate)));
      }
      setRefunds(refundData || []);
    } catch (err) {
      toast.error("Failed to sync dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [currentUserId]);

  const { showRatingForm, setShowRatingForm, rating, setRating, isSubmitting, openRatingModal, handleRatingSubmit } = useProductRating(currentUserId, loadData);

  const handleReturnSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    const finalReason = returnReason === "Others" ? form.customReason.value : returnReason;
    const item = selectedOrder.items.find((i) => (i.orderItemID || i.orderItemId) === selectedItemId);
    const payload = { orderItemId: selectedItemId, quantity: item?.quantity || 1, reason: finalReason, proofImage: form.proofImage.files[0] };

    try {
      await returnService.createReturn(payload);
      toast.success(`Return Sent!`);
      setShowReturnForm(false);
      loadData();
      setActiveTab("returns");
    } catch (err) { toast.error("Error: " + err.message); }
  };

  // if (loading)
  //   return (
  //     <div className="h-screen flex items-center justify-center font-black text-slate-300 animate-pulse uppercase tracking-widest">
  //       Loading ShopSphere...
  //     </div>
  //   );

  return (
    <div className="flex flex-col lg:flex-row min-h-screen w-full bg-[#F4F7FA] font-sans text-slate-900">
      
      {/* SIDEBAR - No icons, just clean layout */}
      <aside className="w-full lg:w-[320px] lg:h-screen flex-shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-100 p-6 lg:p-8 lg:overflow-y-auto">
        <div className="mb-6 lg:mb-10 text-left">
          <h1 className="text-xl lg:text-2xl font-black italic tracking-tighter text-blue-600">
            MY<span className="text-slate-900">DASHBOARD</span>
          </h1>
        </div>

        {/* This will now stack on mobile and look like a list of buttons */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        
        <div className="mt-8 lg:mt-auto pt-6 lg:pt-10 border-t lg:border-t-0 border-slate-50">
          <SellerStatusCard
            status={sellerStatus}
            isModalOpen={isModalOpen}
            onOpenModal={() => setIsModalOpen(true)}
            onCloseModal={() => setIsModalOpen(false)}
            onApply={applyForSellerAccount}
            onSwitch={switchToSellerConsole}
            isLoading={isLoading}
          />
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 p-4 lg:p-8 lg:h-screen lg:overflow-y-auto">
        <div className="max-w-6xl mx-auto">
            {activeTab === "purchases" && (
              <OrderTable orders={orders} onOpen={setSelectedOrder} isCancelled={isCancelled} isReturnable={isReturnable} />
            )}
            {activeTab === "returns" && (
              <ReturnGrid data={returnRequests} onOpenDetail={setSelectedReturnDetail} />
            )}
            {activeTab === "disputes" && (
              <DisputeTable disputes={disputes} onOpenDetail={setSelectedDispute} />
            )}
            {activeTab === "refunds" && (
              <RefundTable refunds={refunds} setActiveTab={setActiveTab} />
            )}
        </div>
      </main>

      {/* MODALS */}
      <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrder(null)} onRaiseReturn={() => setShowReturnForm(true)} onRateProduct={(id) => openRatingModal(id)} isReturnable={isReturnable} isCancellable={isCancellable} isCancelled={isCancelled} onOrderUpdated={loadData} existingReturns={returnRequests} />
      <ReturnFormModal isOpen={showReturnForm} onClose={() => setShowReturnForm(false)} selectedOrder={selectedOrder} onSubmit={handleReturnSubmit} returnReason={returnReason} setReturnReason={setReturnReason} setSelectedItemId={setSelectedItemId} existingReturns={returnRequests} />
      <ReturnDetailsModal data={selectedReturnDetail} onClose={() => setSelectedReturnDetail(null)} onRaiseDispute={(data) => { setDisputeTarget(data); setShowDisputeModal(true); }} />
      <RatingModal isOpen={showRatingForm} onClose={() => setShowRatingForm(false)} rating={rating} setRating={setRating} onSubmit={handleRatingSubmit} isLoading={isSubmitting} />
      <DisputeModal isOpen={showDisputeModal} onClose={() => setShowDisputeModal(false)} returnData={disputeTarget} onSubmit={async (d) => { await disputeService.createDispute(d); toast.success("Dispute Raised!"); setShowDisputeModal(false); loadData(); }} />
      <DisputeDetailsModal isOpen={!!selectedDispute} data={selectedDispute} onClose={() => setSelectedDispute(null)} />
    </div>
  );
};

export default CustomerDashboard;