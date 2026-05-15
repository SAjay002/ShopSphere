import React, { useState } from "react";
import { X, Camera, CheckCircle2, ChevronDown, Lock } from "lucide-react";
// Import your toast library here in the parent, or use a prop if preferred
// import toast from "react-hot-toast";

export const ReturnFormModal = ({
  isOpen,
  onClose,
  selectedOrder,
  onSubmit,
  returnReason,
  setReturnReason,
  setSelectedItemId,
  existingReturns,
  // If you want to handle the file state here and pass it up:
  setProofImage,
}) => {
  const [fileName, setFileName] = useState("");

  if (!isOpen || !selectedOrder) return null;

  const isAlreadyReturned = (item) => {
    // 1. Safety check for data
    if (!existingReturns || !item) return false;

    // 2. Get the ID of the current item we are rendering
    const currentId = String(
      item.orderItemID || item.orderItemId || "",
    ).toLowerCase();

    // 3. If there is no ID, we can't verify, so return false
    if (!currentId) return false;

    // 4. Check if this specific ID exists in the list of returns already raised
    return existingReturns.some((ret) => {
      const existingId = String(
        ret.orderItemId || ret.orderItemID || "",
      ).toLowerCase();
      return existingId === currentId;
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (e.g., 5MB limit) - better than a browser alert
      if (file.size > 5 * 1024 * 1024) {
        // This is where you'd use a toast instead of an alert
        // toast.error("File is too large. Please upload an image under 5MB.");
        return;
      }

      setFileName(file.name);
      if (setProofImage) {
        setProofImage(file);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-[2rem] p-8 md:p-10 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          type="button"
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-all"
        >
          <X size={20} />
        </button>

        <div className="mb-8">
          <h3 className="text-xl font-bold text-slate-900">Initiate Return</h3>
          <p className="text-sm font-medium text-slate-500 mt-1">
            Please provide details for your return request.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-6">
          {/* Item Selection */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">
              Select item to return
            </label>

            <div className="max-h-40 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
              {selectedOrder.items?.map((item) => {
                const isLocked = isAlreadyReturned(item);

                return (
                  <label
                    key={item.orderItemID || item.productId}
                    className={`flex items-center gap-4 p-4 border rounded-2xl transition-all group ${
                      isLocked
                        ? "bg-slate-50 border-slate-100 opacity-60 cursor-not-allowed"
                        : "border-slate-200 hover:border-blue-400 cursor-pointer has-[:checked]:border-blue-500 has-[:checked]:bg-blue-50/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="orderItemId"
                      required
                      disabled={isLocked}
                      // FIX: Fallback check for the ID
                      onChange={() =>
                        setSelectedItemId(item.orderItemID || item.orderItemId)
                      }
                      className="accent-blue-600 size-4 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-sm font-semibold truncate ${isLocked ? "text-slate-400" : "text-slate-700 group-hover:text-slate-900"}`}
                        >
                          {item.productName}
                        </span>
                        {isLocked && (
                          <span className="flex items-center gap-1 text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter shrink-0">
                            <Lock size={10} /> Requested
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        Qty: {item.quantity} • ${item.unitPrice} each
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Reason Selection */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider ml-1">
              Reason for Return
            </label>
            <div className="relative">
              <select
                required
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                className="w-full p-3.5 bg-slate-50 rounded-xl text-sm font-semibold text-slate-700 outline-none border border-slate-200 appearance-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all cursor-pointer"
              >
                <option value="" disabled>
                  Select a reason
                </option>
                <option value="Damaged">Damaged Product</option>
                <option value="Wrong Item">Wrong Item Received</option>
                <option value="Defective">Defective / Not Working</option>
                <option value="Others">Others</option>
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown size={16} />
              </div>
            </div>

            {returnReason === "Others" && (
              <textarea
                name="customReason"
                required
                placeholder="Please describe the issue..."
                className="w-full p-4 bg-slate-50 rounded-xl text-sm font-medium text-slate-700 border border-slate-200 outline-none h-24 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all animate-in fade-in slide-in-from-top-1"
              />
            )}
          </div>

          {/* File Upload Section */}
          <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-2 relative hover:bg-slate-50 hover:border-slate-300 transition-all group">
            {fileName ? (
              <>
                <CheckCircle2 className="text-emerald-500" size={24} />
                <span className="text-xs font-semibold text-emerald-700 truncate max-w-full px-4 text-center">
                  {fileName}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setFileName("");
                  }}
                  className="text-[10px] text-rose-500 font-bold uppercase underline"
                >
                  Remove
                </button>
              </>
            ) : (
              <>
                <Camera
                  className="text-slate-400 group-hover:text-slate-600 transition-colors"
                  size={24}
                />
                <span className="text-xs font-semibold text-slate-500">
                  Upload Photo Proof
                </span>
              </>
            )}
            <input
              type="file"
              name="proofImage"
              required
              accept="image/*"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>

          <button
            type="submit"
            className="w-full p-4 bg-blue-600 text-white rounded-xl font-bold text-sm hover:bg-blue-700 active:scale-[0.98] transition-all shadow-lg shadow-blue-500/20"
          >
            Submit Return Request
          </button>
        </form>
      </div>
    </div>
  );
};
