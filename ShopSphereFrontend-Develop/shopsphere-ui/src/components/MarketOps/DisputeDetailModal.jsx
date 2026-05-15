import React, { useState } from "react";
import {
  Image as ImageIcon,
  XCircle,
  Package,
  User,
  History,
  AlertCircle,
  MessageSquare,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Ban,
  FileText,
  UserCheck,
} from "lucide-react";
import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";

const DisputeDetailModal = ({
  item,
  onClose,
  onResolve,
  onRespond,
  onCloseDispute,
}) => {
  const { userData } = useSelector((state) => state.auth);
  const [note, setNote] = useState("");
  const [resType, setResType] = useState("Refund");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleResolve = async () => {
    if (!note) return toast.error("Please add a resolution note");

    setIsSubmitting(true);
    try {
      await onResolve(item.disputeId, {
        note: note,
        type: resType,
        resolvedBy: userData.userId,
      });
      toast.success(`Dispute resolved via ${resType}`);
      onClose();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to resolve dispute.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRespond = async () => {
    if (!note) return toast.error("Please enter a response message");

    setIsSubmitting(true);
    try {
      await onRespond(item.disputeId, note);
      toast.success("Response sent to customer");
      onClose();
    } catch (error) {
      toast.error("Failed to send response");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseCase = () => {
    toast(
      (t) => (
        <div className="flex flex-col gap-3 p-1">
          <div className="flex items-center gap-2">
            <AlertCircle className="size-5 text-red-500" />
            <span className="text-xs font-bold text-slate-700">
              Confirm Administrative Close?
            </span>
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            This action is permanent and will archive the dispute without
            resolution.
          </p>
          <div className="flex gap-2 mt-1">
            <button
              onClick={async () => {
                try {
                  toast.dismiss(t.id);
                  await onCloseDispute(item.disputeId);
                  toast.success("Case closed successfully");
                  onClose();
                } catch (err) {
                  toast.error("Failed to close case");
                }
              }}
              className="bg-red-600 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-red-700 transition-colors"
            >
              Yes, Close Case
            </button>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-slate-200 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ),
      {
        duration: 6000,
        position: "top-center",
        style: {
          borderRadius: "20px",
          background: "#fff",
          border: "1px solid #fee2e2",
          padding: "16px",
          boxShadow: "0 25px 50px -12px rgb(0 0 0 / 0.25)",
        },
      },
    );
  };

  const isInitial = ["Pending", "Open"].includes(item.status);
  const isResponded = item.status === "Responded";
  const isActive = isInitial || isResponded;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[95vh]">
        {/* Left: Evidence Section */}
        <div className="w-full md:w-5/12 bg-slate-50 p-6 border-r border-slate-100 flex flex-col overflow-y-auto">
          <p className="text-[10px] font-black text-slate-400 uppercase mb-4 tracking-widest flex items-center gap-2">
            <ImageIcon className="size-3" /> Evidence
          </p>
          <div className="aspect-square rounded-2xl overflow-hidden border-2 border-white shadow-sm bg-white mb-6">
            {item.proofImage ? (
              <img
                src={item.proofImage}
                alt="Evidence"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                <ImageIcon className="size-8 mb-2 opacity-20" />
                <p className="text-[9px] font-bold uppercase">
                  No Visual Evidence
                </p>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <p className="text-[9px] font-black text-slate-400 uppercase mb-1">
                Impacted Item
              </p>
              <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                <Package className="size-3 text-red-400" />{" "}
                {item.productName || "Product"}
              </p>
            </div>
            <div className="p-4 bg-red-50 rounded-2xl border border-red-100 border-l-4">
              <p className="text-[9px] font-black text-red-400 uppercase mb-1">
                Customer Issue
              </p>
              <p className="text-xs text-slate-700 font-medium italic leading-relaxed">
                "{item.issue}"
              </p>
            </div>
          </div>
        </div>

        {/* Right: Action Section */}
        <div className="flex-1 p-8 relative overflow-y-auto flex flex-col">
          <button
            onClick={onClose}
            className="absolute right-6 top-6 text-slate-300 hover:text-slate-900 transition-all hover:rotate-90"
          >
            <XCircle className="size-6" />
          </button>

          <div className="flex-1 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-xl font-black text-slate-900 tracking-tight">
                  Case Management
                </h3>
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-tighter">
                  Ref: {item.disputeId?.toString().slice(-12).toUpperCase()}
                </p>
              </div>
              <div
                className={`px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1.5 border ${
                  isActive
                    ? "bg-amber-50 text-amber-600 border-amber-100"
                    : "bg-emerald-50 text-emerald-600 border-emerald-100"
                }`}
              >
                {isActive ? (
                  <Clock className="size-3" />
                ) : (
                  <ShieldCheck className="size-3" />
                )}
                {item.status}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-5">
              <div className="space-y-1">
                <p className="text-[9px] font-black text-slate-400 uppercase">
                  Customer
                </p>
                <p className="text-sm font-bold text-slate-700 flex items-center gap-2">
                  <User className="size-3 text-slate-300" /> {item.customerName}
                </p>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-[9px] font-black text-slate-400 uppercase">
                  Raised By
                </p>
                <p className="text-sm font-bold text-slate-700">
                  {item.raisedBy}
                </p>
              </div>
            </div>

            {isActive ? (
              <div className="space-y-5 animate-in slide-in-from-bottom-2 duration-300">
                <div className="space-y-3">
                  <p className="text-[9px] font-black text-slate-400 uppercase">
                    1. Select Resolution Type
                  </p>
                  <div className="flex gap-2">
                    {["Refund", "Reject", "Replacement"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setResType(type)}
                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${
                          resType === type
                            ? "border-slate-900 bg-slate-900 text-white scale-105 shadow-md"
                            : "border-slate-100 text-slate-400 bg-white"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[9px] font-black text-slate-400 uppercase">
                    2. Action Summary
                  </p>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Enter resolution details..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:ring-2 ring-slate-900 outline-none"
                    rows={4}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  {isInitial && (
                    <button
                      onClick={handleRespond}
                      disabled={!note || isSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[10px] font-black uppercase bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-all"
                    >
                      <MessageSquare className="size-4" />
                      {isSubmitting ? "Processing..." : "Send Initial Response"}
                    </button>
                  )}
                  {isResponded && (
                    <button
                      onClick={handleResolve}
                      disabled={!note || isSubmitting}
                      className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl text-[10px] font-black uppercase bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition-all"
                    >
                      <CheckCircle2 className="size-4" />
                      {isSubmitting
                        ? "Processing..."
                        : "Finalize & Resolve Case"}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* RESOLVED / CLOSED VIEW */
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Resolution Badge */}
                <div className="p-6 bg-slate-900 rounded-3xl text-white shadow-xl relative overflow-hidden group">
                  <div className="relative z-10 flex justify-between items-center">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                        Final Resolution
                      </p>
                      <h4 className="text-2xl font-black italic uppercase tracking-tighter">
                        {item.resolutionType || "Closed"}
                      </h4>
                    </div>
                    <ShieldCheck className="size-12 opacity-20 group-hover:opacity-40 transition-opacity" />
                  </div>
                </div>

                {/* Resolution Details */}
                <div className="space-y-4">
                  <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="size-3 text-slate-400" />
                      <p className="text-[9px] font-black text-slate-400 uppercase">
                        Resolution Note
                      </p>
                    </div>
                    <p className="text-sm text-slate-700 font-medium leading-relaxed italic">
                      "
                      {item.resolutionNote ||
                        "No specific resolution note provided."}
                      "
                    </p>
                  </div>

                  {/* Show response if it exists in the data */}
                  {item.response && (
                    <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="size-3 text-blue-400" />
                        <p className="text-[9px] font-black text-blue-400 uppercase">
                          Internal Response
                        </p>
                      </div>
                      <p className="text-sm text-slate-700 font-medium">
                        {item.response}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-2 text-slate-400">
                      <UserCheck className="size-3" />
                      <span className="text-[10px] font-bold">
                        Processed by: {item.resolvedByInfo || "System"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400">
                      <History className="size-3" />
                      <span className="text-[10px] font-bold">
                        Case Finalized
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {isActive && (
            <div className="mt-8 pt-6 border-t border-slate-100">
              <button
                onClick={handleCloseCase}
                className="w-full group flex items-center justify-center gap-3 py-4 bg-red-50 hover:bg-red-600 text-red-600 hover:text-white rounded-2xl text-[11px] font-black uppercase transition-all duration-300"
              >
                <Ban className="size-4 group-hover:rotate-90 transition-transform" />
                Administrative Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DisputeDetailModal;
