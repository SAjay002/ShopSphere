import React, { useState } from "react";
import {
  X,
  Calendar,
  Package,
  AlertCircle,
  Gavel,
  ImageIcon,
  Hash,
} from "lucide-react";

export const ReturnDetailsModal = ({ data, onClose, onRaiseDispute }) => {
  const [imgError, setImgError] = useState(false);

  if (!data) return null;

  const StatusBadge = ({ status }) => {
    const s = status?.toLowerCase();
    let style = "bg-slate-900 text-white";

    if (s === "approved") style = "bg-emerald-500 text-white";
    if (s === "rejected") style = "bg-rose-500 text-white";
    if (s === "requested") style = "bg-amber-500 text-white";

    return (
      <span
        className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm ${style}`}
      >
        {status || "Processing"}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[4px] z-[80] flex items-center justify-center p-6 animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[85vh] animate-in zoom-in-95 duration-300 border border-white/20">
        {/* HEADER SECTION */}
        <div className="px-8 pt-8 pb-6 flex justify-between items-start shrink-0">
          <div className="space-y-2">
            <StatusBadge status={data.status} />
            <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none flex items-center gap-2">
              Return <span className="text-blue-600 italic">Details</span>
            </h3>
            <div className="flex items-center gap-1.5 text-slate-400">
              <Hash size={12} className="text-blue-400" />
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {data.returnId?.toString().substring(0, 8).toUpperCase()}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-50 hover:bg-rose-50 hover:text-rose-500 rounded-full text-slate-400 transition-all active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT AREA */}
        <div className="px-8 pb-8 overflow-y-auto hide-scrollbar space-y-6 flex-1">
          {/* Main Info Card */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
            {/* Visual Proof */}
            <div className="sm:col-span-2">
              <div className="aspect-square rounded-3xl overflow-hidden ring-4 ring-slate-50 shadow-inner bg-slate-100 relative group">
                {!imgError ? (
                  <img
                    src={
                      data.proofImagePath ||
                      "https://placehold.co/400x400?text=No+Proof"
                    }
                    alt="Return Proof"
                    className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <div className="size-full flex flex-col items-center justify-center text-slate-300 gap-2">
                    <ImageIcon size={24} />
                    <span className="text-[9px] font-black uppercase">
                      Missing
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>

            {/* Item Details */}
            <div className="sm:col-span-3 flex flex-col gap-3">
              <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-100 flex-1">
                <label className="text-[9px] font-black text-blue-500 uppercase tracking-widest block mb-1">
                  Product
                </label>
                <h4 className="text-sm font-bold text-slate-800 leading-snug line-clamp-2">
                  {data.productName}
                </h4>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-100 rounded-lg shadow-sm">
                  <Package size={10} className="text-slate-400" />
                  <span className="text-[10px] font-black text-slate-600">
                    Qty: {data.quantity}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-blue-50/40 rounded-2xl border border-blue-100/50">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">
                  Submission Date
                </label>
                <div className="flex items-center gap-2 text-slate-700">
                  <Calendar size={13} className="text-blue-500" />
                  <span className="text-xs font-bold">
                    {new Date(data.requestedDate).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Reason Section */}
          <div className="relative group">
            <div className="absolute inset-0 bg-blue-600/5 rounded-3xl -rotate-1 group-hover:rotate-0 transition-transform" />
            <div className="relative p-6 bg-white rounded-3xl border border-slate-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={14} className="text-blue-500" />
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">
                  Customer Remarks
                </span>
              </div>
              <p className="text-sm font-medium text-slate-600 italic leading-relaxed">
                "{data.reason}"
              </p>
            </div>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-6 bg-slate-50/80 border-t border-slate-100 flex flex-col gap-3 shrink-0">
          {data.status?.toLowerCase() === "rejected" && !data.hasDispute && (
            <button
              onClick={() => onRaiseDispute(data)}
              className="group w-full py-4 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.1em] shadow-lg shadow-rose-200 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              <Gavel
                size={16}
                className="transition-transform group-hover:-rotate-12"
              />
              Raise Formal Dispute
            </button>
          )}

          {data.hasDispute && (
            <div className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold text-[10px] uppercase tracking-widest text-center flex items-center justify-center gap-3 italic overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
              <Gavel size={14} className="text-blue-400" />
              Investigation in Progress
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full py-3.5 bg-white hover:bg-slate-100 text-slate-500 rounded-2xl font-bold text-[10px] uppercase tracking-widest border border-slate-200 transition-all active:scale-98"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
};
