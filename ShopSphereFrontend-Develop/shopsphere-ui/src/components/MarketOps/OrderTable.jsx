import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  ShieldAlert,
  Filter,
} from "lucide-react";

const OrderTable = ({
  loading,
  activeTab,
  data,
  currentPage,
  setCurrentPage,
  itemsPerPage,
  onUpdateStatus,
}) => {
  // New Local State for the Header Dropdown Filter
  const [statusFilter, setStatusFilter] = useState("ALL");

  // 1. Filter the data based on the dropdown selection
  const filteredByStatus =
    statusFilter === "ALL"
      ? data
      : data.filter((item) => item.status.toUpperCase() === statusFilter);

  // 2. Pagination logic based on the filtered results
  const totalPages = Math.ceil(filteredByStatus.length / itemsPerPage);
  const currentItems = filteredByStatus.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const getStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case "success":
      case "confirmed":
        return "bg-green-100 text-green-700 border border-green-200";
      case "disputed":
        return "bg-red-100 text-red-700 border border-red-200";
      case "pending":
        return "bg-amber-100 text-amber-700 border border-amber-200";
      case "delivered":
        return "bg-blue-100 text-blue-700 border border-blue-200";
      default:
        return "bg-slate-100 text-slate-600 border border-slate-200";
    }
  };

  return (
    <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col min-h-[700px] overflow-hidden">
      {/* Table Header with Filter Dropdown */}
      <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
        <div className="flex items-center gap-3">
          <h4 className="text-lg font-black tracking-tight">
            {activeTab === "PAYMENTS"
              ? "Recent Transactions"
              : "Flagged Disputes"}
          </h4>
          {activeTab === "DISPUTES" && (
            <ShieldAlert className="size-5 text-red-500 animate-pulse" />
          )}
        </div>

        {/* --- THE FILTER DROPDOWN --- */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
          <Filter className="size-3 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-transparent text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer text-slate-600"
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending Only</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="DELIVERED">Delivered</option>
            <option value="SHIPPED">Shipped</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto flex-grow">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Reference
              </th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Amount
              </th>
              <th className="p-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                Status
              </th>
              <th className="p-4 text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
              <tr>
                <td
                  colSpan="4"
                  className="p-20 text-center font-black text-slate-200 uppercase tracking-widest"
                >
                  Syncing...
                </td>
              </tr>
            ) : (
              currentItems.map((p) => (
                <tr
                  key={p.orderId}
                  className="hover:bg-slate-50/50 transition-colors group"
                >
                  <td className="p-4">
                    <div className="flex flex-col">
                      <p className="text-sm font-black flex items-center gap-2">
                        {p.id}{" "}
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase font-bold">
                          {p.itemsCount} items
                        </span>
                      </p>
                      <p className="text-[10px] text-slate-400 font-mono tracking-tight">
                        {p.orderId}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 text-xs font-bold text-slate-600">
                    {p.amount}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${getStatusStyles(p.status)}`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    {p.status === "Pending" || activeTab === "DISPUTES" ? (
                      <button
                        onClick={() => onUpdateStatus(p.orderId, "Success")}
                        className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border transition-all ${
                          activeTab === "DISPUTES"
                            ? "text-red-600 border-red-100 hover:bg-red-50"
                            : "text-blue-600 border-blue-100 hover:bg-blue-50"
                        }`}
                      >
                        {activeTab === "DISPUTES"
                          ? "Resolve"
                          : "Verify Success"}
                      </button>
                    ) : (
                      <CheckCircle2
                        className={`size-4 ml-auto mr-4 ${["Success", "Confirmed", "Delivered"].includes(p.status) ? "text-green-500" : "text-slate-200"}`}
                      />
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {!loading && currentItems.length === 0 && (
          <div className="p-20 text-center">
            <AlertCircle className="size-10 text-slate-200 mx-auto mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">
              No {statusFilter !== "ALL" ? statusFilter : ""} Records Found
            </p>
          </div>
        )}
      </div>

      {/* Pagination Footer */}
      {filteredByStatus.length > 0 && (
        <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between mt-auto">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} of {totalPages || 1}
          </p>
          <div className="flex items-center gap-1.5">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-25"
            >
              <ChevronLeft className="size-4 text-slate-600" />
            </button>
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-25"
            >
              <ChevronRight className="size-4 text-slate-600" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTable;
