import React, { useState, useEffect } from "react";
import {
  X,
  Package,
  AlertCircle,
  CheckCircle,
  Ban,
  ArrowUpRight,
  ShieldAlert,
  Upload,
  Calendar,
  User,
  ShoppingBag,
  ExternalLink,
  IndianRupee,
  Image as ImageIcon,
} from "lucide-react";

const ReturnDetailsModal = ({
  isOpen,
  onClose,
  returnData,
  onAction,
  isLoading,
}) => {
  const [isDisputeMode, setIsDisputeMode] = useState(false);
  const [disputeIssue, setDisputeIssue] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (!isOpen) {
      setIsDisputeMode(false);
      setDisputeIssue("");
      setSelectedFile(null);
    }
  }, [isOpen]);

  if (!isOpen || !returnData) return null;

  // Decision Phase: Actions for initial requests
  const isDecisionPhase = ["Pending", "Requested"].includes(returnData.status);

  /**
   * UPDATED LOGIC:
   * We remove "Rejected" from isFinalized to prevent the dispute button from showing
   * when the seller has already opted to reject the return.
   */
  const isFinalized = ["Approved", "ForceApproved", "Received"].includes(
    returnData.status,
  );

  // Button only shows if finalized, not already disputed, and NOT rejected
  const canRaiseDispute =
    isFinalized &&
    !returnData.hasExistingDispute &&
    returnData.status !== "Rejected";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh] overflow-hidden border border-slate-200">
        {/* HEADER */}
        <div className="px-8 py-6 flex justify-between items-center bg-slate-50 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900 rounded-2xl text-white">
              <ShoppingBag size={20} />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 tracking-tight uppercase italic">
                Return <span className="text-blue-600">Verification</span>
              </h2>
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                REF: {returnData.orderRef}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-200 text-slate-400 rounded-xl transition-all"
          >
            <X size={20} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
          {/* PRODUCT CARD */}
          <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden">
            <div className="relative z-10 flex justify-between items-start">
              <div className="flex gap-4">
                <div className="size-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                  <Package className="text-blue-400" size={24} />
                </div>
                <div>
                  <p className="text-[8px] font-black text-blue-400 uppercase tracking-[0.2em] mb-1">
                    Item Identity
                  </p>
                  <h3 className="text-lg font-black uppercase italic tracking-tight leading-none">
                    {returnData.productName}
                  </h3>
                  <p className="text-[10px] font-mono text-white/40 mt-1">
                    #{returnData.orderItemId}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[8px] font-bold text-white/30 uppercase mb-1">
                  Settlement
                </p>
                <div className="text-xl font-black text-blue-400 flex items-center justify-end">
                  <IndianRupee size={16} />
                  {returnData.amount}
                </div>
              </div>
            </div>
          </div>

          {/* IMAGE PREVIEW SECTION */}
          {returnData.proofImagePath && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <ImageIcon size={14} className="text-blue-500" />
                <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                  Visual Evidence
                </span>
              </div>
              <div className="group relative rounded-[2rem] overflow-hidden border-4 border-slate-50 shadow-inner bg-slate-100 aspect-video">
                <img
                  src={returnData.proofImagePath}
                  alt="Proof"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <a
                  href={returnData.proofImagePath}
                  target="_blank"
                  rel="noreferrer"
                  className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm"
                >
                  <div className="bg-white text-slate-900 px-4 py-2 rounded-full flex items-center gap-2 text-[10px] font-black uppercase">
                    <ExternalLink size={14} /> Expand Image
                  </div>
                </a>
              </div>
            </div>
          )}

          {/* DETAILS GRID */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[8px] font-black text-slate-400 uppercase mb-1">
                Customer
              </p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <User size={12} className="text-blue-500" />{" "}
                {returnData.customerName}
              </p>
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p className="text-[8px] font-black text-slate-400 uppercase mb-1">
                Requested On
              </p>
              <p className="text-xs font-bold text-slate-900 flex items-center gap-2">
                <Calendar size={12} className="text-blue-500" />{" "}
                {new Date(returnData.requestedDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* REASON */}
          <div className="bg-rose-50/50 border border-rose-100 rounded-3xl p-6 relative">
            <AlertCircle
              className="absolute top-4 right-4 text-rose-200"
              size={24}
            />
            <p className="text-[9px] font-black text-rose-400 uppercase tracking-widest mb-3">
              Reason for Return
            </p>
            <p className="text-sm font-medium text-slate-700 italic leading-snug">
              "{returnData.reason}"
            </p>
          </div>
        </div>

        {/* FOOTER ACTIONS */}
        <div className="p-8 bg-slate-50 border-t border-slate-200 shrink-0">
          {isDecisionPhase ? (
            <div className="grid grid-cols-3 gap-3">
              <button
                disabled={isLoading}
                onClick={() => onAction(returnData.returnId, "approve")}
                className="flex flex-col items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-emerald-100"
              >
                <CheckCircle size={18} /> Approve
              </button>
              <button
                disabled={isLoading}
                onClick={() => onAction(returnData.returnId, "reject")}
                className="flex flex-col items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-rose-100"
              >
                <Ban size={18} /> Reject
              </button>
              <button
                disabled={isLoading}
                onClick={() => onAction(returnData.returnId, "escalate")}
                className="flex flex-col items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all active:scale-95"
              >
                <ArrowUpRight size={18} /> Support
              </button>
            </div>
          ) : (
            <div className="w-full">
              {!isDisputeMode ? (
                <div className="flex items-center gap-4">
                  {canRaiseDispute ? (
                    <button
                      onClick={() => setIsDisputeMode(true)}
                      className="flex-1 py-4 bg-amber-400 hover:bg-amber-500 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 transition-all"
                    >
                      <ShieldAlert size={18} /> Report Damage / Missing
                    </button>
                  ) : (
                    <div className="flex-1 py-4 bg-slate-200 rounded-2xl text-center">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                        {returnData.hasExistingDispute
                          ? "Dispute Active"
                          : `Status: ${returnData.status}`}
                      </p>
                    </div>
                  )}
                  <button
                    onClick={onClose}
                    className="px-6 text-slate-400 font-black text-[10px] uppercase"
                  >
                    Dismiss
                  </button>
                </div>
              ) : (
                <div className="space-y-4 animate-in slide-in-from-bottom-2">
                  <div className="flex justify-between items-center">
                    <h5 className="text-[9px] font-black text-slate-900 uppercase">
                      New Dispute Claim
                    </h5>
                    <button
                      onClick={() => setIsDisputeMode(false)}
                      className="text-[9px] font-black text-rose-500 uppercase underline"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="flex flex-col md:flex-row gap-3">
                    <textarea
                      placeholder="Details of the discrepancy..."
                      className="flex-1 p-4 rounded-2xl border-2 border-slate-100 text-xs bg-white outline-none focus:border-blue-400 min-h-[80px]"
                      value={disputeIssue}
                      onChange={(e) => setDisputeIssue(e.target.value)}
                    />
                    <label className="border-2 border-dashed border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-blue-50 min-w-[140px]">
                      <Upload size={18} className="text-slate-400" />
                      <span className="text-[8px] font-black text-slate-400 uppercase text-center">
                        {selectedFile
                          ? selectedFile.name.slice(0, 10) + "..."
                          : "Add Photo"}
                      </span>
                      <input
                        type="file"
                        className="hidden"
                        onChange={(e) => setSelectedFile(e.target.files[0])}
                        accept="image/*"
                      />
                    </label>
                  </div>
                  <button
                    onClick={() =>
                      onAction(returnData.returnId, "dispute", {
                        OrderItemId: returnData.orderItemId,
                        Issue: disputeIssue,
                        ProofImage: selectedFile,
                        RaisedBy: "Seller",
                      })
                    }
                    disabled={isLoading || !disputeIssue}
                    className="w-full py-4 bg-amber-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-xl shadow-amber-100"
                  >
                    {isLoading ? "Submitting..." : "Lodge Official Dispute"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReturnDetailsModal;
