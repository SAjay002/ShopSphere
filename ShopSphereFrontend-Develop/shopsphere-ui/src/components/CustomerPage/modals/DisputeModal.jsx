import React, { useState } from "react";
import {
  X,
  Gavel,
  AlertCircle,
  Send,
  Camera,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";

export const DisputeModal = ({ isOpen, onClose, returnData, onSubmit }) => {
  const [issue, setIssue] = useState("");
  const [proofImage, setProofImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // --- NEW: Define allowed types ---
  const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/avif"];

  if (!isOpen || !returnData) return null;

  // Validation Helper
  const validateAndSetFile = (file) => {
    if (file && ALLOWED_TYPES.includes(file.type)) {
      setProofImage(file);
      setFileName(file.name);
    } else {
      // You can replace this with a toast.error() if you use react-hot-toast
      alert("Invalid file type. Only PNG, JPEG, JPG, and AVIF are allowed.");
      setProofImage(null);
      setFileName("");
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!proofImage) return;

    onSubmit({
      OrderItemId: returnData.orderItemId || returnData.OrderItemId,
      Issue: issue,
      RaisedBy: "Customer",
      ProofImage: proofImage,
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4 transition-all animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-xl rounded-[3.5rem] shadow-[0_32px_64px_-15px_rgba(0,0,0,0.2)] relative overflow-hidden flex flex-col">
        {/* Header Section */}
        <div className="relative p-10 bg-slate-900 text-white overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] size-64 bg-rose-500/20 rounded-full blur-3xl" />
          <button
            onClick={onClose}
            className="absolute top-8 right-8 text-slate-400 hover:text-white transition-all hover:rotate-90"
          >
            <X size={24} />
          </button>

          <div className="relative z-10 flex items-center gap-6">
            <div className="size-16 bg-rose-500 rounded-3xl flex items-center justify-center text-white shadow-lg shadow-rose-500/20">
              <Gavel size={32} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-rose-500/20 text-rose-400 text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">
                  Escalation Required
                </span>
              </div>
              <h3 className="text-2xl font-black italic uppercase tracking-tight leading-none">
                Open Dispute
              </h3>
              <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-2">
                Tracing Order Item:{" "}
                <span className="text-slate-200">
                  #{returnData.orderItemId?.substring(0, 8) || "N/A"}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar"
        >
          <div className="bg-amber-50/50 border border-amber-100 p-6 rounded-3xl flex gap-4 items-start">
            <ShieldAlert className="text-amber-500 shrink-0" size={20} />
            <p className="text-[11px] font-bold text-amber-700 leading-relaxed uppercase tracking-tight">
              A mediator will review this claim. Providing clear photos in
              **PNG, JPG, or AVIF** will significantly speed up the resolution.
            </p>
          </div>

          {/* Issue Description */}
          <div className="space-y-3">
            <div className="flex justify-between items-end px-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                State Your Case
              </label>
              <span
                className={`text-[9px] font-black uppercase ${issue.length > 230 ? "text-rose-500" : "text-slate-300"}`}
              >
                {issue.length} / 255
              </span>
            </div>
            <textarea
              required
              maxLength={255}
              value={issue}
              onChange={(e) => setIssue(e.target.value)}
              placeholder="Explain why the rejection was unfair..."
              className="w-full p-8 bg-slate-50 border-2 border-slate-50 rounded-[2.5rem] text-sm font-bold text-slate-700 focus:bg-white focus:border-rose-500/20 focus:ring-4 focus:ring-rose-500/5 outline-none transition-all h-40 resize-none shadow-inner"
            />
          </div>

          {/* Evidence Upload Zone */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">
              Visual Evidence
            </label>
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`relative p-10 border-2 border-dashed rounded-[2.5rem] flex flex-col items-center justify-center gap-3 transition-all cursor-pointer
                ${
                  dragActive
                    ? "border-rose-500 bg-rose-50 scale-[1.02] shadow-xl shadow-rose-100/50"
                    : fileName
                      ? "border-emerald-200 bg-emerald-50/30"
                      : "border-slate-100 bg-slate-50/50 hover:border-rose-500/30 hover:bg-slate-50"
                }`}
            >
              {fileName ? (
                <div className="flex flex-col items-center animate-in zoom-in duration-300">
                  <div className="size-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white mb-2 shadow-lg shadow-emerald-200">
                    <CheckCircle2 size={24} />
                  </div>
                  <span className="text-[10px] font-black text-emerald-600 uppercase tracking-wider text-center px-4 truncate max-w-[250px]">
                    {fileName}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setFileName("");
                      setProofImage(null);
                    }}
                    className="mt-2 text-[9px] font-black text-rose-400 uppercase hover:text-rose-600 underline"
                  >
                    Change Image
                  </button>
                </div>
              ) : (
                <>
                  <div
                    className={`size-14 rounded-2xl flex items-center justify-center shadow-sm mb-1 transition-colors ${dragActive ? "bg-rose-500 text-white" : "bg-white text-slate-300"}`}
                  >
                    <Camera size={24} />
                  </div>
                  <div className="text-center">
                    <span
                      className={`text-[11px] font-black uppercase block transition-colors ${dragActive ? "text-rose-600" : "text-slate-900"}`}
                    >
                      {dragActive ? "Drop Photo Here" : "Click or Drag Photo"}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase mt-1">
                      PNG, JPG, AVIF up to 5MB
                    </span>
                  </div>
                </>
              )}
              <input
                type="file"
                required={!proofImage}
                // --- Updated Accept attribute ---
                accept=".png,.jpg,.jpeg,.avif,image/png,image/jpeg,image/avif"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="grid grid-cols-2 gap-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="py-5 bg-slate-100 text-slate-500 rounded-2xl font-black text-[11px] uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!issue || !proofImage}
              className="py-5 bg-rose-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-widest shadow-xl shadow-rose-200 hover:bg-rose-700 disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center gap-3 active:scale-95"
            >
              Finalize Claim <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
