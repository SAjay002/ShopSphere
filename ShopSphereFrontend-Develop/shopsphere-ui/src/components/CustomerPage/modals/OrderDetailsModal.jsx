import React, { useState } from "react";
import {
  X,
  Package,
  CheckCircle2,
  Star,
  Loader2,
  AlertTriangle,
  Truck,
  Calendar,
  Hash,
  ClipboardCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { cancelOrderApi } from "../../../services/orderApi";

export const OrderDetailsModal = ({
  order,
  onClose,
  onRaiseReturn,
  onRateProduct,
  isReturnable,
  isCancellable,
  isCancelled,
  onOrderUpdated,
  existingReturns = [],
}) => {
  const [isCancelling, setIsCancelling] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  // --- LOGIC: HANDLE PENDING -> CONFIRMED MAPPING ---
  const rawStatus = order.status || "Pending";
  const displayStatus = rawStatus === "Pending" ? "Confirmed" : rawStatus;
  const isActuallyCancelled = isCancelled(rawStatus);

  const isItemLocked = (item) => {
    if (!item || !existingReturns || existingReturns.length === 0) return false;
    const currentId = String(
      item.orderItemID || item.orderItemId || "",
    ).toLowerCase();
    if (!currentId) return false;

    return existingReturns.some((req) => {
      const returnId = String(
        req.orderItemId || req.orderItemID || "",
      ).toLowerCase();
      return returnId === currentId;
    });
  };

  const areAllItemsReturned =
    order.items?.length > 0 && order.items.every((item) => isItemLocked(item));

  const handleCancelOrder = () => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3 p-1">
          <p className="text-sm font-bold text-slate-800">
            Confirm Cancellation?
          </p>
          <p className="text-[11px] text-slate-500 uppercase font-black tracking-tight text-slate-400">
            This action cannot be undone.
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => {
                toast.dismiss(t.id);
                executeCancellation();
              }}
              className="bg-rose-600 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase hover:bg-rose-700 transition-colors"
            >
              Yes, Cancel
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="bg-slate-100 text-slate-600 px-4 py-2 rounded-lg text-[10px] font-black uppercase hover:bg-slate-200 transition-colors"
            >
              No, Keep it
            </button>
          </div>
        </div>
      ),
      { duration: 5000, position: "top-center" },
    );
  };

  const executeCancellation = async () => {
    setIsCancelling(true);
    const loadingToast = toast.loading("Processing cancellation...");
    try {
      await cancelOrderApi(order.orderId, order.customerId);
      toast.success("Order cancelled successfully.", { id: loadingToast });
      if (onOrderUpdated) await onOrderUpdated();
      onClose();
    } catch (error) {
      toast.error("Cancellation failed.", { id: loadingToast });
    } finally {
      setIsCancelling(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Tracking ID copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl relative max-h-[90vh] overflow-y-auto custom-scrollbar animate-in fade-in zoom-in duration-300">
        <button
          onClick={onClose}
          disabled={isCancelling}
          className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-all hover:rotate-90"
        >
          <X size={24} />
        </button>

        <h3 className="text-2xl font-black mb-1 italic uppercase text-slate-900 tracking-tighter">
          Order Details
        </h3>
        <p className="text-[10px] font-black text-slate-400 uppercase mb-8 tracking-widest">
          Order ID: {order.orderId}
        </p>

        {order.shipment && (
          <div className="mb-8 bg-blue-50/50 border border-blue-100 rounded-[2.5rem] p-6 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4 relative z-10">
              <div className="p-2 bg-blue-600 rounded-xl text-white">
                <Truck size={16} />
              </div>
              <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">
                Shipment Tracking
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-400 uppercase">
                  Carrier & ID
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-slate-700 italic uppercase">
                    {order.shipment.carrier || "Standard"}
                  </p>
                  {order.shipment.trackingNumber && (
                    <button
                      onClick={() =>
                        copyToClipboard(order.shipment.trackingNumber)
                      }
                      className="flex items-center gap-1.5 px-2 py-1 bg-white border border-blue-100 rounded-lg text-[10px] font-black text-blue-600 hover:bg-blue-600 hover:text-white transition-all"
                    >
                      {copied ? (
                        <ClipboardCheck size={12} />
                      ) : (
                        <Hash size={12} />
                      )}{" "}
                      {order.shipment.trackingNumber}
                    </button>
                  )}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-400 uppercase">
                  Delivery Date
                </p>
                <p className="text-xs font-bold text-slate-700 flex items-center gap-2 italic">
                  <Calendar size={14} className="text-blue-500" />
                  {order.shipment.deliveryDate
                    ? new Date(order.shipment.deliveryDate).toDateString()
                    : "Processing..."}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3 mb-8">
          {order.items?.map((item) => {
            const itemKey =
              item.orderItemID || item.orderItemId || item.productId;
            const isLocked = isItemLocked(item);

            return (
              <div
                key={itemKey}
                className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="size-14 bg-white rounded-xl overflow-hidden flex items-center justify-center shadow-sm border border-slate-100 flex-shrink-0">
                    <img
                      src={
                        item.imageUrl ||
                        "https://placehold.co/200x200?text=Product"
                      }
                      alt={item.productName}
                      className="size-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-black text-sm text-slate-800 leading-tight">
                      {item.productName}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      Unit price: ₹{item.unitPrice}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {isReturnable(rawStatus) && (
                    <>
                      {isLocked ? (
                        <span className="flex items-center gap-1 px-3 py-1 bg-amber-50 border border-amber-100 rounded-lg text-[9px] font-black text-amber-600 uppercase italic">
                          <AlertTriangle size={10} /> Return Raised
                        </span>
                      ) : (
                        <button
                          onClick={() => onRateProduct(item.productId)}
                          className="flex items-center gap-1 px-3 py-1 bg-white border border-slate-200 rounded-lg text-[9px] font-black text-amber-500 uppercase hover:bg-amber-500 hover:text-white transition-all shadow-sm"
                        >
                          <Star size={10} fill="currentColor" /> Rate
                        </button>
                      )}
                    </>
                  )}
                  <span className="font-black text-xs text-slate-400 bg-white px-3 py-1.5 rounded-xl border border-slate-100">
                    x{item.quantity}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
            <p className="text-[9px] font-black text-slate-400 uppercase mb-1 tracking-widest">
              Grand Total
            </p>
            <p className="text-xl font-black italic text-slate-900 tracking-tighter">
              ₹{order.totalAmount}
            </p>
          </div>
          {/* Updated Status Box for Confirmed/Pending */}
          <div
            className={`p-6 rounded-[2rem] border ${isActuallyCancelled ? "bg-rose-50 border-rose-100" : "bg-emerald-50 border-emerald-100"}`}
          >
            <p
              className={`text-[9px] font-black uppercase mb-1 tracking-widest ${isActuallyCancelled ? "text-rose-600" : "text-emerald-600"}`}
            >
              Status
            </p>
            <div
              className={`flex items-center gap-2 font-black text-sm italic uppercase ${isActuallyCancelled ? "text-rose-700" : "text-emerald-700"}`}
            >
              {isActuallyCancelled ? (
                <AlertTriangle size={16} />
              ) : (
                <CheckCircle2 size={16} />
              )}
              {displayStatus}
            </div>
          </div>
        </div>

        <div className="flex gap-4">
          {!isActuallyCancelled ? (
            <>
              {isCancellable(rawStatus) && (
                <button
                  onClick={handleCancelOrder}
                  disabled={isCancelling}
                  className="flex-1 p-5 bg-rose-50 text-rose-600 rounded-2xl font-black text-[10px] uppercase hover:bg-rose-600 hover:text-white transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
                >
                  {isCancelling ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Revoking...
                    </>
                  ) : (
                    "Cancel Order"
                  )}
                </button>
              )}
              {isReturnable(rawStatus) && (
                <button
                  onClick={onRaiseReturn}
                  disabled={isCancelling || areAllItemsReturned}
                  className={`flex-1 p-5 rounded-2xl font-black text-[10px] uppercase transition-all flex items-center justify-center gap-2 ${
                    areAllItemsReturned
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed border border-dashed border-slate-300"
                      : "bg-blue-600 text-white shadow-xl shadow-blue-200 hover:bg-blue-700 hover:scale-[1.02] active:scale-95"
                  }`}
                >
                  {areAllItemsReturned
                    ? "Return Already Requested"
                    : "Raise Return Request"}
                </button>
              )}
            </>
          ) : (
            <div className="w-full text-center p-6 bg-rose-50 rounded-2xl text-[10px] font-black text-rose-500 uppercase border border-rose-100 tracking-widest italic flex items-center justify-center gap-2">
              <AlertTriangle size={16} /> This Order has been Revoked
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
