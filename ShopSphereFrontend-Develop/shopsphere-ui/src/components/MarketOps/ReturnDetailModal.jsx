import React from "react";
import { XCircle, ImageIcon, Package, User, Calendar } from "lucide-react";

const ReturnDetailModal = ({ item, onClose, onAction }) => {
  const formatDate = (dateString) => {
    if (!dateString) return "Not Set";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* Left Side: Evidence */}
        <div className="w-full md:w-5/12 bg-slate-50 p-6 border-r border-slate-100 flex flex-col">
          <p className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest">
            Photo Evidence
          </p>
          <div className="aspect-square rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white relative">
            {item.proofImage ? (
              <img
                src={item.proofImage}
                alt="Evidence"
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.src =
                    "https://via.placeholder.com/300?text=Load+Failed";
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                <ImageIcon className="size-8 mb-2 opacity-20" />
                <p className="text-[9px] font-bold">No Image Provided</p>
              </div>
            )}
          </div>
          <div className="mt-6 p-4 bg-white rounded-2xl shadow-sm border border-slate-100">
            <p className="text-[9px] font-black text-slate-400 uppercase">
              Refund Value
            </p>
            <p className="text-lg font-black text-slate-900">{item.amount}</p>
          </div>
        </div>

        {/* Right Side: Details */}
        <div className="flex-1 p-8 relative">
          <button
            onClick={onClose}
            className="absolute right-6 top-6 text-slate-300 hover:text-slate-900 transition-colors"
          >
            <XCircle className="size-6" />
          </button>

          <div className="space-y-6">
            <div>
              <span className="px-2 py-1 bg-red-100 text-red-600 text-[8px] font-black uppercase rounded italic">
                Status: {item.status}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">
                Investigation Details
              </h3>
              <p className="text-[10px] font-mono text-slate-400">
                Order Ref: {item.id}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Package className="size-4 text-slate-400 mt-1" />
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase">
                    Product
                  </p>
                  <p className="text-sm font-bold text-slate-700">
                    {item.productName} (Qty: {item.quantity})
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <User className="size-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase">
                      Customer
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {item.customerName || "N/A"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="size-4 text-slate-400 mt-1" />
                  <div>
                    <p className="text-[9px] font-black text-slate-400 uppercase">
                      Requested Date
                    </p>
                    <p className="text-sm font-bold text-slate-700">
                      {formatDate(item.requestedDate)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase mb-1">
                  Reason for Return
                </p>
                <p className="text-xs text-slate-600 font-medium italic leading-relaxed">
                  "{item.reason}"
                </p>
              </div>
            </div>

            {(item.status === "Escalated" || item.status === "Requested") && (
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => {
                    onAction(item.orderId, "FORCE_APPROVE");
                    onClose();
                  }}
                  className="flex-1 bg-slate-900 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-600 transition-all shadow-lg"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    onAction(item.orderId, "FORCE_REJECT");
                    onClose();
                  }}
                  className="flex-1 border-2 border-slate-100 text-slate-400 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:border-red-500 hover:text-red-500 transition-all"
                >
                  Reject
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReturnDetailModal;
