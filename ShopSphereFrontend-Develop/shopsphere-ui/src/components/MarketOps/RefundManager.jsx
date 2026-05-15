import React, { useState, useMemo } from "react";
import {
  CheckCircle2,
  XCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ShieldCheck,
  AlertCircle,
  LayoutList,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

const RefundManager = ({ data = [], onAction }) => {
  const [filterStatus, setFilterStatus] = useState("INITIATED");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const pendingCount = data.filter(
    (i) => (i.status || "Initiated") === "Initiated",
  ).length;

  const failedCount = data.filter((i) => {
    const s = (i.status || "").toUpperCase();
    return s === "FAILED" || s === "REJECTED";
  }).length;

  const processedData = useMemo(() => {
    let list = [...data];
    list.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      list = list.filter(
        (item) =>
          item.customerName?.toLowerCase().includes(searchLower) ||
          item.id?.toLowerCase().includes(searchLower),
      );
    }

    if (filterStatus !== "ALL") {
      list = list.filter((item) => {
        const status = (item.status || "Initiated").toUpperCase();
        if (filterStatus === "FAILED")
          return status === "FAILED" || status === "REJECTED";
        return status === filterStatus;
      });
    }
    return list;
  }, [data, filterStatus, searchTerm]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage);
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    (currentPage - 1) * itemsPerPage + itemsPerPage,
  );

  const getStatusConfig = (status) => {
    const s = (status || "Pending").toUpperCase();
    if (s === "FAILED" || s === "REJECTED")
      return {
        bg: "bg-rose-50",
        text: "text-rose-600",
        border: "border-rose-100",
        icon: <XCircle className="size-3" />,
      };
    if (s === "COMPLETED" || s === "PROCESSED")
      return {
        bg: "bg-emerald-50",
        text: "text-emerald-500",
        border: "border-emerald-100",
        icon: <ShieldCheck className="size-3" />,
      };
    return {
      bg: "bg-orange-50",
      text: "text-orange-500",
      border: "border-orange-100",
      icon: <Clock className="size-3" />,
    };
  };

  return (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden min-h-[750px] flex flex-col font-sans">
      {/* 1. TOP STATUS BAR */}
      {pendingCount > 0 && (
        <div className="bg-slate-900 py-2.5 flex items-center justify-center gap-3">
          <div className="size-1.5 rounded-full bg-orange-500 animate-pulse" />
          <p className="text-[9px] font-black text-white uppercase tracking-[0.3em]">
            Queue: <span className="text-orange-400">{pendingCount}</span>{" "}
            Pending Refunds
          </p>
        </div>
      )}

      {/* 2. HEADER & FILTERS */}
      <div className="p-10 pb-8 border-b border-slate-50 bg-gradient-to-br from-slate-50/50 to-white flex flex-col gap-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="p-4 bg-[#8B5CF6] rounded-2xl shadow-[0_10px_25px_rgba(139,92,246,0.3)] -rotate-2">
              <LayoutList className="size-6 text-white" />
            </div>
            <div>
              <h4 className="text-2xl font-black tracking-tighter text-slate-900 uppercase italic leading-none">
                Work Queue
              </h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">
                Finance Manager
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {["ALL", "INITIATED", "FAILED", "COMPLETED"].map((status) => (
              <button
                key={status}
                onClick={() => {
                  setFilterStatus(status);
                  setCurrentPage(1);
                }}
                className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase transition-all border-2 ${
                  filterStatus === status
                    ? "bg-slate-900 text-white border-slate-900 shadow-xl scale-105"
                    : "bg-white border-slate-50 text-slate-400 hover:border-slate-200"
                }`}
              >
                {status === "INITIATED"
                  ? "Pending"
                  : status === "COMPLETED"
                    ? "Settled"
                    : status}
                {status === "ALL"
                  ? ` (${data.length})`
                  : status === "INITIATED"
                    ? ` (${pendingCount})`
                    : ""}
              </button>
            ))}
          </div>
        </div>

        {/* FULL WIDTH SEARCH BAR */}
        <div className="relative w-full group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 size-5 text-slate-300 group-focus-within:text-[#8B5CF6] transition-colors" />
          <input
            type="text"
            placeholder="Search transaction ID or customer..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-14 pr-12 py-4.5 bg-white border border-slate-100 rounded-[1.25rem] text-[13px] font-bold focus:ring-8 ring-purple-500/5 outline-none transition-all shadow-sm placeholder:text-slate-300"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 hover:text-rose-500"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
      </div>

      {/* 3. TABLE CONTENT */}
      <div className="flex-1 overflow-auto px-6">
        {paginatedData.length === 0 ? (
          <div className="py-32 text-center flex flex-col items-center">
            <ShieldCheck className="size-16 text-slate-100 mb-4" />
            <p className="text-slate-300 font-black uppercase text-[10px] tracking-[0.5em]">
              Empty Queue
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-separate border-spacing-y-4">
            <thead>
              <tr>
                <th className="px-6 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-300">
                  Request Details
                </th>
                <th className="px-6 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 text-center">
                  Payment
                </th>
                <th className="px-6 py-2 text-[9px] font-black uppercase tracking-[0.2em] text-slate-300 text-right pr-12">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map((item) => {
                const config = getStatusConfig(item.status);
                const isPending =
                  (item.status || "Initiated").toUpperCase() === "INITIATED";
                const isFailed = ["FAILED", "REJECTED"].includes(
                  (item.status || "").toUpperCase(),
                );

                return (
                  <tr key={item.orderId} className="group">
                    <td className="bg-white border-y border-l border-slate-50 p-6 rounded-l-[2.5rem] transition-colors group-hover:bg-slate-50/30">
                      <div className="flex items-center gap-5">
                        <div
                          className={`size-14 rounded-2xl flex items-center justify-center font-black text-xl border-2 shadow-sm ${isPending ? "bg-orange-50 border-orange-100 text-orange-500 animate-pulse" : "bg-white border-slate-100 text-slate-900"}`}
                        >
                          ₹
                        </div>
                        <div>
                          <p className="text-sm font-black text-slate-900 uppercase italic tracking-tighter">
                            {item.id || "N/A"}
                          </p>
                          <p className="text-[11px] text-slate-400 font-bold uppercase mt-0.5">
                            {item.customerName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="bg-white border-y border-slate-50 p-6 text-center transition-colors group-hover:bg-slate-50/30">
                      <p
                        className={`text-lg font-black tracking-tighter ${isPending ? "text-orange-500" : "text-slate-900"}`}
                      >
                        {item.amount}
                      </p>
                      <div className="flex items-center justify-center gap-1.5 text-[9px] font-black text-slate-300 uppercase mt-1">
                        <Calendar className="size-3" /> {item.date || "Today"}
                      </div>
                    </td>
                    <td className="bg-white border-y border-r border-slate-50 p-6 rounded-r-[2.5rem] text-right pr-10 transition-colors group-hover:bg-slate-50/30">
                      <div className="flex items-center justify-end gap-5">
                        <span
                          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase border-2 ${config.bg} ${config.text} ${config.border}`}
                        >
                          {config.icon} {item.status || "Pending"}
                        </span>
                        {isPending && (
                          <div className="flex gap-2">
                            <button
                              onClick={() =>
                                onAction(item.orderId, "REFUND_COMPLETE")
                              }
                              className="px-6 py-3 bg-slate-900 text-white text-[10px] font-black uppercase rounded-xl hover:bg-emerald-500 transition-all shadow-lg active:scale-95 flex items-center gap-2"
                            >
                              <CheckCircle2 className="size-3" /> Complete
                            </button>
                            <button
                              onClick={() =>
                                onAction(item.orderId, "REFUND_FAIL")
                              }
                              className="p-3 bg-white border border-slate-100 text-slate-300 hover:text-rose-500 hover:border-rose-100 rounded-xl transition-all active:scale-95"
                            >
                              <AlertCircle className="size-4" />
                            </button>
                          </div>
                        )}
                        {isFailed && (
                          <button
                            onClick={() =>
                              onAction(item.orderId, "REFUND_COMPLETE")
                            }
                            className="px-6 py-3 bg-rose-600 text-white text-[10px] font-black uppercase rounded-xl hover:bg-rose-700 transition-all shadow-lg active:scale-95 flex items-center gap-2"
                          >
                            <RotateCcw className="size-3" /> Retry
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* 4. FOOTER */}
      {totalPages > 1 && (
        <div className="p-8 bg-slate-50/30 border-t border-slate-50 flex items-center justify-between">
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest pl-4">
            Showing <span className="text-slate-900">{currentPage}</span> of{" "}
            {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-3 rounded-xl border border-slate-100 bg-white disabled:opacity-30 hover:bg-slate-900 hover:text-white transition-all"
            >
              <ChevronLeft className="size-4" />
            </button>
            <div className="flex gap-1">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${currentPage === i + 1 ? "bg-slate-900 text-white shadow-lg scale-110" : "bg-white text-slate-300 border border-slate-100 hover:border-slate-300"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl border border-slate-100 bg-white disabled:opacity-30 hover:bg-slate-900 hover:text-white transition-all"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default RefundManager;
