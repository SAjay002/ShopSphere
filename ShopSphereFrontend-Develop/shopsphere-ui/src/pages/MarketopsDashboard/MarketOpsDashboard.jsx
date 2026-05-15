import React, { useState, useEffect, useCallback } from "react";
import toast, { Toaster } from "react-hot-toast";
import { useSelector } from "react-redux";

// Service Imports
import {
  getAllOrdersApi,
  updatePaymentStatusApi,
} from "../../services/orderApi";
import { returnService } from "../../services/ReturnRequest";
import { disputeService } from "../../services/DisputeService";
import { refundService } from "../../services/RefundService";

// Component Imports
import DashboardHeader from "../../components/MarketOps/DashBoardHeader";
import OrderTable from "../../components/MarketOps/OrderTable";
import DisputeManager from "../../components/MarketOps/DisputeManager";
import SidebarStats from "../../components/MarketOps/SideBarStats";
import ReturnRequests from "../../components/MarketOps/ReturnRequest";
import RefundManager from "../../components/MarketOps/RefundManager";

const MarketOpsDashboard = () => {
  const [allPayments, setAllPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("PAYMENTS");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const { userData } = useSelector((state) => state.auth);

  // Helper to handle data consistency
  // const clean = (res) => (Array.isArray(res) ? res : res?.data || []);

  const fetchOrders = useCallback(async () => {
    const clean = (res) => (Array.isArray(res) ? res : res?.data || []);
    try {
      setLoading(true);
      const [ordersRes, returnsRes, disputesRes, refundsRes] =
        await Promise.all([
          getAllOrdersApi().catch(() => []),
          returnService.getAllReturns().catch(() => []),
          disputeService.getAllDisputes().catch(() => []),
          refundService.getAllRefunds().catch(() => []),
        ]);

      // 1. Map Orders
      const formattedOrders = clean(ordersRes).map((order) => ({
        id: `ORD-${(order.orderId || "").toString().slice(-4)}`,
        orderId: order.orderId,
        amount: `₹${order.totalAmount || 0}`,
        status: order.status || "Pending",
        date: new Date(order.orderDate).toLocaleDateString(),
        itemsCount: order.items?.length || 0,
        customerName: order.customerName || "Guest User",
        type: "ORDER",
      }));

      // 2. Map Returns
      const formattedReturns = clean(returnsRes).map((ret) => ({
        id: ret.orderRef || "REF-ERROR",
        orderId: ret.returnId,
        productName: ret.productName,
        quantity: ret.quantity,
        customerName: ret.customerName,
        amount: `₹${ret.amount || 0}`,
        status: ret.status,
        reason: ret.reason,
        requestedDate: ret.requestedDate,
        proofImage: ret.proofImagePath,
        type: "RETURN",
      }));

      // 3. Map Disputes
      const formattedDisputes = clean(disputesRes).map((dis) => ({
        disputeId: dis.disputeId,
        orderItemId: dis.orderItemId,
        productName: dis.productName || "General Dispute",
        quantity: dis.quantity || 1,
        orderDate: dis.orderDate,
        raisedBy: dis.raisedBy || "Customer",
        customerName: dis.customerName || "Guest User",
        issue: dis.issue || "No issue description",
        status: dis.status || "Open",
        proofImage: dis.proofImagePath, // Map the image path correctly

        // New Fields for History/Resolution View
        resolutionNote: dis.resolutionNote,
        resolutionType: dis.resolutionType,
        response: dis.response,
        resolvedByInfo: dis.resolvedByInfo,

        type: "DISPUTE",
      }));

      // 4. Map Refunds
      const formattedRefunds = clean(refundsRes).map((ref) => ({
        id: ref.orderRef || "N/A",
        orderId: ref.refundId,
        amount: `₹${ref.amount || 0}`,
        status: ref.status || "Initiated",
        customerName: ref.customerName || "Guest",
        type: "REFUND",
      }));

      setAllPayments([
        ...formattedOrders,
        ...formattedReturns,
        ...formattedDisputes,
        ...formattedRefunds,
      ]);
    } catch (error) {
      console.error("Fetch Error:", error);
      toast.error("System Sync Failed");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // toast.dismiss();
    fetchOrders();
  }, []);

  const handleOpsAction = async (id, actionType, data = null) => {
    const tid = toast.loading(`Processing ${actionType}...`);
    try {
      switch (actionType) {
        case "UPDATE_ORDER_STATUS":
          // If id is an object, extract orderId, otherwise use id directly
          await updatePaymentStatusApi(id.orderId || id, "Success");
          break;
        case "RESOLVE":
          await disputeService.resolveDispute(id, {
            note: data?.note || "No note provided",
            type: data?.type || "Refund",
            resolvedBy: userData.userId,
          });
          break;
        // Inside MarketOpsDashboard.js -> handleOpsAction function
        case "RESPOND":
          // We pass 'id' (disputeId) and 'data' (which is the 'note' string from the modal)
          await disputeService.respondToDispute(id, data);
          break;
        case "CLOSE_DISPUTE":
          await disputeService.closeDispute(id);
          break;
        case "FORCE_APPROVE":
          await returnService.forceApprove(id);
          break;
        case "FORCE_REJECT":
          await returnService.forceReject(id);
          break;
        case "REFUND_COMPLETE":
          await refundService.processRefund(id);
          break;
        case "REFUND_FAIL":
          await refundService.failRefund(id);
          break;
        default:
          break;
      }

      await fetchOrders();
    } catch (error) {
      console.error("Action Error:", error);
    }
  };

  const getItems = (type) => allPayments.filter((p) => p.type === type);

  const renderActiveComponent = () => {
    if (loading)
      return (
        <div className="p-20 text-center font-black text-slate-300 animate-pulse">
          SYNCING...
        </div>
      );
    console.log();

    switch (activeTab) {
      case "DISPUTES":
        return (
          <DisputeManager
            data={getItems("DISPUTE")}
            onResolve={(id, incomingdata) =>
              handleOpsAction(id, "RESOLVE", incomingdata)
            }
            onCloseDispute={(id) => handleOpsAction(id, "CLOSE_DISPUTE")}
            // ADD THIS PROP:
            onRespond={(id, note) => handleOpsAction(id, "RESPOND", note)}
          />
        );
      case "RETURNS":
        return (
          <ReturnRequests
            data={getItems("RETURN")}
            onProcess={(id, action) => handleOpsAction(id, action)}
          />
        );
      case "REFUNDS":
        return (
          <RefundManager
            data={getItems("REFUND")}
            onAction={(id, type) => handleOpsAction(id, type)}
          />
        );
      default:
        return (
          <OrderTable
            loading={loading}
            activeTab="PAYMENTS"
            data={getItems("ORDER")}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            itemsPerPage={itemsPerPage}
            onUpdateStatus={(id) => handleOpsAction(id, "UPDATE_ORDER_STATUS")}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        <DashboardHeader
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setCurrentPage(1);
          }}
          disputeCount={getItems("DISPUTE").length}
          returnCount={getItems("RETURN").length}
          refundCount={getItems("REFUND").length}
        />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">{renderActiveComponent()}</div>
          <SidebarStats allPayments={allPayments} activeTab={activeTab} />
        </div>
      </div>
    </div>
  );
};

export default MarketOpsDashboard;
