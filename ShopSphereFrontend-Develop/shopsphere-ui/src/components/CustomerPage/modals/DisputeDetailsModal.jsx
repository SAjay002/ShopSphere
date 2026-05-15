import React, { useEffect } from "react";
import {
  X,
  Gavel,
  Package,
  User,
  ImageIcon,
  ShieldCheck,
  Info,
  Layers,
  Quote,
  Barcode,
  MessageSquare,
  ClipboardCheck,
} from "lucide-react";

export const DisputeDetailsModal = ({ isOpen, data, onClose }) => {
  useEffect(() => {
    if (data) console.log("Rendering Dispute Modal with:", data);
  }, [data]);

  if (!isOpen || !data) return null;

  const getVal = (key) =>
    data[key] || data[key.charAt(0).toUpperCase() + key.slice(1)];

  const status = getVal("status") || "Open";

  // Mapping numeric Resolution Type to text
  const getResolutionTypeText = (type) => {
    const t = type?.toString();
    if (t === "1") return "Refund Issued";
    if (t === "2") return "Rejection Upheld";
    if (t === "3") return "Partial Credit";
    return "Pending Audit";
  };

  const getStatusStyles = (s) => {
    const low = s.toLowerCase();
    if (low.includes("open"))
      return "bg-amber-500 text-white shadow-md shadow-amber-100";
    if (low.includes("closed") || low.includes("resolv"))
      return "bg-emerald-500 text-white shadow-md shadow-emerald-100";
    return "bg-slate-600 text-white";
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-2xl rounded-[2rem] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-slate-100 animate-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="px-8 py-6 border-b border-slate-50 flex justify-between items-center bg-white shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Gavel size={18} className="text-rose-500" />
              <h3 className="text-xl font-black text-slate-900 tracking-tighter italic uppercase">
                Dispute <span className="text-rose-500">File</span>
              </h3>
            </div>
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest break-all max-w-[400px]">
              ID: {getVal("disputeId")?.toString().toUpperCase()}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2.5 bg-slate-50 hover:bg-rose-500 hover:text-white rounded-xl transition-all text-slate-400 group"
          >
            <X
              size={18}
              className="group-hover:rotate-90 transition-transform"
            />
          </button>
        </div>

        {/* BODY */}
        <div className="px-8 py-6 overflow-y-auto space-y-6 custom-scrollbar">
          {/* TOP STATS */}
          <div className="grid grid-cols-2 gap-3">
            <div
              className={`p-4 rounded-2xl flex flex-col items-center justify-center text-center ${getStatusStyles(status)}`}
            >
              <p className="text-[8px] font-black uppercase mb-0.5 opacity-80">
                Case Status
              </p>
              <p className="text-sm font-black uppercase italic leading-none">
                {status}
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col">
              <div className="flex items-center gap-2 mb-1 justify-center">
                <Barcode size={12} className="text-blue-500" />
                <p className="text-[8px] font-black text-slate-400 uppercase">
                  Order Item ID
                </p>
              </div>
              <div className="max-h-[32px] overflow-y-auto bg-white rounded-lg p-1 border border-slate-200/50">
                <p className="text-[9px] font-bold text-slate-800 break-all text-center">
                  {getVal("orderItemId")}
                </p>
              </div>
            </div>
          </div>

          {/* PRODUCT & ISSUE */}
          <div className="p-6 bg-white rounded-[1.5rem] border border-slate-200 shadow-sm relative">
            <div className="flex items-center gap-4 mb-4">
              <div className="size-10 bg-slate-900 rounded-xl flex items-center justify-center">
                <Package className="text-blue-400" size={20} />
              </div>
              <div>
                <p className="text-[8px] font-black text-blue-500 uppercase tracking-widest">
                  Disputed Product
                </p>
                <h4 className="text-lg font-black text-slate-900 uppercase italic leading-tight">
                  {getVal("productName")}
                </h4>
              </div>
            </div>
            <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100 relative">
              <Quote
                size={12}
                className="absolute top-2 right-2 text-rose-200"
              />
              <p className="text-[10px] font-black text-rose-500 uppercase mb-1">
                Customer Issue:
              </p>
              <p className="text-xs font-bold italic text-slate-700 leading-relaxed">
                "{getVal("issue")}"
              </p>
            </div>
          </div>

          {/* DYNAMIC RESPONSE & RESOLUTION SECTION */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* SELLER RESPONSE */}
            <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-blue-600 mb-1">
                <MessageSquare size={14} />
                <h5 className="text-[9px] font-black uppercase tracking-widest">
                  Seller Response
                </h5>
              </div>
              <p className="text-xs font-bold text-slate-600 leading-relaxed italic">
                {getVal("response") || "No response submitted by seller yet."}
              </p>
            </div>

            {/* RESOLUTION TYPE & NOTE */}
            <div className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-2">
              <div className="flex items-center gap-2 text-emerald-600 mb-1">
                <ClipboardCheck size={14} />
                <h5 className="text-[9px] font-black uppercase tracking-widest">
                  Official Verdict
                </h5>
              </div>
              <div className="inline-block px-2 py-0.5 bg-emerald-500 text-white text-[8px] font-black rounded uppercase tracking-widest mb-1">
                {getResolutionTypeText(getVal("resolutionType"))}
              </div>
              <p className="text-xs text-slate-700 font-bold leading-relaxed">
                {getVal("resolutionNote") ||
                  "Verdict pending final review by ShopSphere Admin."}
              </p>
            </div>
          </div>

          {/* EVIDENCE IMAGE */}
          <div className="space-y-2">
            <h5 className="text-[9px] font-black text-slate-900 uppercase tracking-widest px-1 flex items-center gap-2">
              <ImageIcon size={12} className="text-slate-400" /> Visual Evidence
            </h5>
            <div className="aspect-video bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden shadow-inner">
              <img
                src={getVal("proofImagePath")}
                alt="Evidence"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    "https://placehold.co/600x337/f8fafc/94a3b8?text=NO+IMAGE+EVIDENCE";
                }}
              />
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="px-8 py-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User size={14} className="text-slate-400" />
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-tighter">
              Reviewer:{" "}
              <span className="text-slate-900">
                {getVal("resolvedByInfo") || "System"}
              </span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="px-8 py-3 bg-slate-900 text-white rounded-xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-rose-600 transition-all active:scale-[0.98]"
          >
            Close File
          </button>
        </div>
      </div>
    </div>
  );
};
