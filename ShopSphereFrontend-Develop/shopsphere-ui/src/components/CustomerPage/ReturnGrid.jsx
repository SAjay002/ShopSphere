import React, { useState, useMemo } from "react";
import {
  RefreshCcw,
  ChevronRight,
  Calendar,
  Hash,
  Search,
  X,
  ChevronLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Package,
  Truck,
  AlertTriangle,
  ChevronDown,
} from "lucide-react";

const hideScrollbarStyle = `
  .hide-scrollbar::-webkit-scrollbar { display: none !important; }
  .hide-scrollbar { -ms-overflow-style: none !important; scrollbar-width: none !important; }
  
  .return-grid-header {
    display: grid;
    grid-template-columns: 2.5fr 1.5fr 1.5fr 0.5fr;
    padding: 1.5rem 2rem;
  }

  .return-grid-row {
    display: grid;
    grid-template-columns: 2.5fr 1.5fr 1.5fr 0.5fr;
    align-items: center;
    padding: 2rem;
  }
`;

export const ReturnGrid = ({ data = [], onOpenDetail }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  const getStatusConfig = (status) => {
    const s = status?.toString().toLowerCase() || "";
    const configs = {
      requested: {
        label: "Requested",
        style: "bg-amber-50 text-amber-700 border-amber-100",
        icon: <Clock size={12} />,
      },
      approved: {
        label: "Approved",
        style: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: <CheckCircle2 size={12} />,
      },
      forceapproved: {
        label: "Approved",
        style: "bg-emerald-50 text-emerald-700 border-emerald-100",
        icon: <CheckCircle2 size={12} />,
      },
      rejected: {
        label: "Rejected",
        style: "bg-rose-50 text-rose-700 border-rose-100",
        icon: <XCircle size={12} />,
      },
      forcerejected: {
        label: "Rejected",
        style: "bg-rose-50 text-rose-700 border-rose-100",
        icon: <XCircle size={12} />,
      },
      escalated: {
        label: "Escalated",
        style: "bg-purple-50 text-purple-700 border-purple-100",
        icon: <AlertTriangle size={12} />,
      },
      "pickup scheduled": {
        label: "Pickup Scheduled",
        style: "bg-blue-50 text-blue-700 border-blue-100",
        icon: <Truck size={12} />,
      },
      pickupscheduled: {
        label: "Pickup Scheduled",
        style: "bg-blue-50 text-blue-700 border-blue-100",
        icon: <Truck size={12} />,
      },
      received: {
        label: "Received",
        style: "bg-indigo-50 text-indigo-700 border-indigo-100",
        icon: <Package size={12} />,
      },
    };
    return (
      configs[s] || {
        label: status || "Unknown",
        style: "bg-slate-50 text-slate-500 border-slate-200",
        icon: <Package size={12} />,
      }
    );
  };

  const processedData = useMemo(() => {
    // 1. FILTER: Exclude records where reason is "Order Cancelled: Cancelled"
    let filtered = data.filter((item) => {
      const reasonText = item.reason?.toString().trim() || "";
      return reasonText !== "Order Cancelled: Cancelled";
    });

    // 2. STATUS FILTER
    if (filterStatus !== "All") {
      filtered = filtered.filter((item) => {
        const currentStatus = item.status?.toString().toLowerCase();
        const target = filterStatus.toLowerCase();
        if (target === "approved") return currentStatus.includes("approved");
        if (target === "rejected") return currentStatus.includes("rejected");
        return currentStatus === target;
      });
    }

    // 3. SEARCH FILTER
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (i) =>
          i.productName?.toLowerCase().includes(term) ||
          i.returnId?.toString().toLowerCase().includes(term),
      );
    }

    // 4. SORT BY DATE
    return filtered.sort(
      (a, b) => new Date(b.requestedDate) - new Date(a.requestedDate),
    );
  }, [data, filterStatus, searchTerm]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage) || 1;
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 hide-scrollbar">
      <style>{hideScrollbarStyle}</style>

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row justify-between items-end gap-6 mb-10 px-2">
        <div>
          <div className="flex items-center gap-4 mb-2">
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
              RETURN <span className="text-blue-600">HISTORY</span>
            </h3>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
            <span className="w-6 h-px bg-slate-300" /> TRACK YOUR REPLACEMENTS
            AND RETURNS
          </p>
        </div>

        {/* TOOLBAR */}
        <div className="flex flex-col md:flex-row items-center gap-3 w-full lg:w-auto bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative flex-1 w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Return ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-10 py-3 bg-slate-50 border-none rounded-xl text-xs font-bold focus:ring-2 ring-blue-500/20 outline-none"
            />
            {searchTerm && (
              <X
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-300 cursor-pointer"
              />
            )}
          </div>

          <div className="relative w-full md:w-48">
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-4 pr-10 py-3 bg-slate-50 border-none rounded-xl text-[10px] font-black uppercase appearance-none cursor-pointer outline-none text-slate-700"
            >
              <option value="All">ALL STATUSES</option>
              <option value="Requested">Requested</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* GRID */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden">
        <div className="return-grid-header bg-slate-50/50 border-b border-slate-100">
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
            Product Details
          </span>
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
            Timeline
          </span>
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">
            Status
          </span>
          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-right px-4">
            Action
          </span>
        </div>

        <div className="divide-y divide-slate-50">
          {paginatedData.map((req) => {
            const config = getStatusConfig(req.status);
            return (
              <div
                key={req.returnId}
                onClick={() => onOpenDetail(req)}
                className="return-grid-row group hover:bg-slate-50/80 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-5">
                  <div className="size-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500 shrink-0">
                    <RefreshCcw size={22} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Hash size={10} className="text-blue-500" />
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                        {req.returnId?.toString().substring(0, 8).toUpperCase()}
                      </span>
                    </div>
                    <h4 className="text-base font-black text-slate-900 truncate uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                      {req.productName}
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="size-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 border border-slate-100">
                    <Calendar size={16} />
                  </div>
                  <div>
                    <p className="text-[8px] font-black text-slate-400 uppercase">
                      Requested
                    </p>
                    <p className="text-[11px] font-black text-slate-800 uppercase">
                      {new Date(req.requestedDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex justify-center">
                  <span
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase border-2 shadow-sm ${config.style}`}
                  >
                    {config.icon} {config.label}
                  </span>
                </div>

                <div className="text-right">
                  <div className="inline-flex p-3 bg-slate-50 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-all border border-slate-100 group-hover:shadow-lg group-hover:-translate-x-2">
                    <ChevronRight size={18} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {processedData.length === 0 && (
          <div className="p-24 text-center">
            <Package className="mx-auto size-12 text-slate-200 mb-4" />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              No matching return records
            </p>
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-10 px-8 py-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            PAGE {currentPage} OF {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:border-blue-400 transition-all shadow-sm"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex gap-1 px-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-11 h-11 rounded-xl text-[10px] font-black transition-all ${currentPage === i + 1 ? "bg-slate-900 text-white shadow-xl scale-110" : "bg-white text-slate-400 border border-slate-100"}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:border-blue-400 transition-all shadow-sm"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
