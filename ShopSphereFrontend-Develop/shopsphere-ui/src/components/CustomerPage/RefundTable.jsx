import React, { useState, useMemo } from "react";
import {
  IndianRupee,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowLeftRight,
  ShieldCheck,
  Calendar,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from "lucide-react";

const hideScrollbarStyle = `
  .hide-scrollbar::-webkit-scrollbar { display: none !important; }
  .hide-scrollbar { -ms-overflow-style: none !important; scrollbar-width: none !important; }
  
  .refund-grid-row {
    display: grid;
    grid-template-columns: 2.2fr 1fr 1.4fr;
    align-items: center;
  }

  @media (max-width: 1024px) {
    .refund-grid-row {
      grid-template-columns: 1fr;
      gap: 1.25rem;
    }
  }
`;

export const RefundTable = ({ refunds = [], setActiveTab }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const getStatusConfig = (status) => {
    const s = status?.toString().toLowerCase();
    if (s === "2" || s === "completed")
      return {
        label: "Completed",
        style: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: <CheckCircle2 size={13} />,
        bar: "bg-emerald-500",
        percentage: "100%",
      };
    if (s === "4" || s === "processed")
      return {
        label: "Processed",
        style: "bg-blue-50 text-blue-700 border-blue-100",
        icon: <ShieldCheck size={13} />,
        bar: "bg-blue-600",
        percentage: "70%",
      };
    if (s === "3" || s === "failed")
      return {
        label: "Failed",
        style: "bg-rose-50 text-rose-700 border-rose-100",
        icon: <AlertCircle size={13} />,
        bar: "bg-rose-500",
        percentage: "100%",
      };
    return {
      label: "Initiated",
      style: "bg-amber-50 text-amber-700 border-amber-100",
      icon: <Clock size={13} />,
      bar: "bg-amber-500",
      percentage: "30%",
    };
  };

  const filteredRefunds = useMemo(() => {
    let result = refunds.filter((refund) => {
      const config = getStatusConfig(refund.status);
      const matchesStatus =
        filterStatus === "All" || config.label === filterStatus;
      const matchesSearch =
        refund.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        refund.refundId?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });
    return result.sort(
      (a, b) => new Date(b.processedDate || 0) - new Date(a.processedDate || 0),
    );
  }, [refunds, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredRefunds.length / itemsPerPage) || 1;
  const paginatedRefunds = filteredRefunds.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const resetFilters = () => {
    setSearchTerm("");
    setFilterStatus("All");
    setCurrentPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 hide-scrollbar">
      <style>{hideScrollbarStyle}</style>

      {/* 1. Header (Balanced Size) */}
      <div className="flex flex-col lg:flex-row justify-between items-center gap-6 mb-10 px-2">
        <div className="w-full lg:w-auto">
          <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
            REFUND <span className="text-blue-600">HISTORY</span>
          </h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mt-3 flex items-center gap-2">
            <span className="w-6 h-px bg-slate-300" /> Operational Management
            Interface
          </p>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative flex-1 lg:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-xl text-xs font-bold outline-none ring-blue-500/10 focus:ring-2"
            />
          </div>
          <div className="relative">
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-4 pr-10 py-3 bg-slate-50 border-none rounded-xl text-[10px] font-black uppercase appearance-none cursor-pointer outline-none min-w-[120px]"
            >
              <option value="All">ALL STATUS</option>
              <option value="Initiated">Initiated</option>
              <option value="Processed">Processed</option>
              <option value="Completed">Completed</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-3 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 2. Refund Rows (Medium Plus Padding) */}
      <div className="space-y-4">
        {paginatedRefunds.length > 0 ? (
          paginatedRefunds.map((refund) => {
            const config = getStatusConfig(refund.status);
            return (
              <div
                key={refund.refundId}
                className="group bg-white rounded-[1.8rem] border border-slate-100 shadow-sm hover:border-blue-200 transition-all duration-300 overflow-hidden"
              >
                <div className="p-6">
                  <div className="refund-grid-row gap-8">
                    {/* Column 1: Product */}
                    <div className="flex items-center gap-5">
                      <div className="size-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-100 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500 shrink-0">
                        <IndianRupee size={24} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${config.style}`}
                          >
                            {config.label}
                          </span>
                          <span className="text-[9px] font-bold text-slate-300 uppercase tracking-tight">
                            #{refund.refundId?.substring(0, 8).toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-lg font-black text-slate-900 truncate uppercase tracking-tight leading-tight">
                          {refund.productName || "Order Item"}
                        </h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                          QTY: {refund.quantity || 1}
                        </p>
                      </div>
                    </div>

                    {/* Column 2: Financials */}
                    <div className="flex flex-col items-center border-x border-slate-50 px-4 text-center">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                        TOTAL REFUND
                      </p>
                      <div className="flex items-center gap-1.5">
                        <IndianRupee className="size-4 text-blue-600" />
                        <span className="text-2xl font-black text-slate-900 tracking-tighter">
                          {refund.amount?.toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>

                    {/* Column 3: Timeline */}
                    <div className="pl-4">
                      <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex items-center justify-between shadow-inner">
                        <div className="flex items-center gap-3">
                          <div className="size-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-slate-400 border border-slate-100">
                            <Calendar size={18} />
                          </div>
                          <div>
                            <p className="text-[8px] font-black text-slate-400 uppercase">
                              PROCESSED ON
                            </p>
                            <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                              {refund.processedDate
                                ? new Date(
                                    refund.processedDate,
                                  ).toLocaleDateString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                  })
                                : "IN QUEUE"}
                            </p>
                          </div>
                        </div>
                        <div
                          className={`size-8 rounded-full ${config.bar} flex items-center justify-center text-white shadow-lg`}
                        >
                          <ArrowLeftRight size={14} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-slate-50">
                  <div
                    className={`h-full ${config.bar} transition-all duration-1000 ease-out opacity-50`}
                    style={{ width: config.percentage }}
                  />
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 text-center px-6">
            <Receipt className="size-12 text-slate-200 mb-6" />
            <h4 className="text-2xl font-black text-slate-900 uppercase italic">
              No records found
            </h4>
            <button
              onClick={resetFilters}
              className="mt-8 px-8 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-blue-600 transition-all shadow-lg"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* 3. Pagination */}
      {totalPages > 1 && paginatedRefunds.length > 0 && (
        <div className="flex items-center justify-between mt-10 mb-16 px-8 py-5 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Showing Page {currentPage} of {totalPages}
          </span>
          <div className="flex gap-3">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-30 hover:bg-white hover:border-blue-400 transition-all"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-30 hover:bg-white hover:border-blue-400 transition-all"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
