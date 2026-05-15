import React, { useState } from "react";
import {
  RotateCcw,
  PackageSearch,
  Truck,
  CheckCircle2,
  Loader2,
  Filter,
  AlertCircle,
  PackageCheck,
  MapPin,
} from "lucide-react";
import { returnService } from "../../services/ReturnRequest";
import { toast } from "react-hot-toast";

const ReturnsList = ({ orders, onRefresh }) => {
  const [loadingId, setLoadingId] = useState(null);
  const [localFilter, setLocalFilter] = useState("PENDING_LOGISTICS");

  const filteredData = (orders || []).filter((item) => {
    if (localFilter === "PENDING_LOGISTICS") {
      return item.status === "Approved" || item.status === "ForceApproved";
    }
    if (localFilter === "PICKED_UP") return item.status === "PickupScheduled";
    if (localFilter === "RECEIVED") return item.status === "Received";
    return true;
  });

  const getStatusStyle = (status) => {
    switch (status) {
      case "Approved":
      case "ForceApproved":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "PickupScheduled":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "Received":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const handleLogisticsAction = async (returnId, actionType) => {
    setLoadingId(`${returnId}-${actionType}`);
    try {
      if (actionType === "schedule-pickup") {
        await returnService.schedulePickup(returnId);
        toast.success("Pickup scheduled!");
      } else if (actionType === "mark-received") {
        await returnService.markReceived(returnId);
        toast.success("Package received at warehouse");
      }
      if (onRefresh) await onRefresh();
    } catch (err) {
      toast.error("Action failed");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
      {/* Tab Header */}
      <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between bg-white gap-4">
        <div>
          <h4 className="text-sm font-black text-slate-900 uppercase tracking-tighter flex items-center gap-2">
            <PackageCheck className="size-5 text-slate-900" />
            Logistics Movement Queue
          </h4>
          <p className="text-[10px] text-slate-400 font-bold uppercase mt-1 tracking-widest">
            Manage Pickups & Warehouse Inbound
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-4 py-2 rounded-2xl">
          <Filter className="size-3 text-slate-400" />
          <select
            value={localFilter}
            onChange={(e) => setLocalFilter(e.target.value)}
            className="text-[11px] font-black uppercase outline-none bg-transparent text-slate-700 cursor-pointer"
          >
            <option value="PENDING_LOGISTICS">Need Pickup (Pending)</option>
            <option value="PICKED_UP">In Transit (Picked Up)</option>
            <option value="RECEIVED">Warehouse (Received)</option>
            <option value="ALL">Total History</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50">
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                Inbound Item
              </th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                Customer & Reason
              </th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100">
                Current Phase
              </th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 text-right">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredData.length > 0 ? (
              filteredData.map((item) => (
                <tr
                  key={item.returnId}
                  className="hover:bg-slate-50/30 transition-all"
                >
                  <td className="p-5">
                    <div className="flex flex-col">
                      <span className="font-black text-xs text-slate-500 mb-1">
                        REF: {item.orderRef}
                      </span>
                      <span className="font-black text-sm text-slate-900 uppercase italic leading-tight">
                        {item.productName}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">
                        QTY: {item.quantity || 1}
                      </span>
                    </div>
                  </td>

                  <td className="p-5">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-slate-700 font-bold text-[11px]">
                        <MapPin className="size-3 text-slate-400" />{" "}
                        {item.customerName}
                      </div>
                      <div className="flex items-start gap-1.5 p-2 bg-slate-50 rounded-lg border border-dashed border-slate-200 mt-1">
                        <AlertCircle className="size-3 text-slate-400 mt-0.5 shrink-0" />
                        <p className="text-[10px] text-slate-500 font-medium leading-relaxed italic">
                          "
                          {item.reason?.length > 50
                            ? item.reason.substring(0, 50) + "..."
                            : item.reason}
                          "
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="p-5">
                    <span
                      className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${getStatusStyle(item.status)}`}
                    >
                      {item.status === "ForceApproved"
                        ? "Admin Approved"
                        : item.status}
                    </span>
                  </td>

                  <td className="p-5">
                    <div className="flex justify-end gap-2">
                      {/* STEP 1: ONLY Show Schedule Pickup when Approved */}
                      {(item.status === "Approved" ||
                        item.status === "ForceApproved") && (
                        <button
                          onClick={() =>
                            handleLogisticsAction(
                              item.returnId,
                              "schedule-pickup",
                            )
                          }
                          disabled={loadingId !== null}
                          className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase hover:bg-orange-600 transition-all shadow-lg shadow-slate-200 active:scale-95"
                        >
                          {loadingId === `${item.returnId}-schedule-pickup` ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <Truck className="size-3" />
                          )}
                          Schedule Pickup
                        </button>
                      )}

                      {/* STEP 2: ONLY Show Confirm Reception when Picked Up */}
                      {item.status === "PickupScheduled" && (
                        <button
                          onClick={() =>
                            handleLogisticsAction(
                              item.returnId,
                              "mark-received",
                            )
                          }
                          disabled={loadingId !== null}
                          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-[10px] font-black uppercase shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition-all active:scale-95"
                        >
                          {loadingId === `${item.returnId}-mark-received` ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <RotateCcw className="size-3" />
                          )}
                          Confirm Reception
                        </button>
                      )}

                      {/* STEP 3: Show final status when Received */}
                      {item.status === "Received" && (
                        <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 text-slate-500 rounded-xl text-[10px] font-black uppercase border border-slate-200 opacity-60">
                          <CheckCircle2 className="size-3 text-emerald-500" />
                          Warehouse In-Stock
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-32 text-center">
                  <div className="inline-flex p-6 bg-slate-50 rounded-full mb-4">
                    <PackageSearch className="size-10 text-slate-200" />
                  </div>
                  <p className="text-[11px] font-black uppercase text-slate-300 tracking-[0.2em]">
                    No Shipments Found in this Phase
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReturnsList;
