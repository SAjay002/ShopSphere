import React, { useState, useMemo } from "react";
import {
  Gavel,
  ChevronRight,
  Calendar,
  Hash,
  Search,
  X,
  ChevronLeft,
  Archive,
  Scale,
  Inbox,
  Filter,
} from "lucide-react";

// CSS to ensure the UI stays clean
const hideScrollbarStyle = `
  .hide-scrollbar::-webkit-scrollbar { display: none !important; }
  .hide-scrollbar { -ms-overflow-style: none !important; scrollbar-width: none !important; }
`;

export const DisputeTable = ({ disputes = [], onOpenDetail }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const statusWeight = { Open: 1, Responded: 2, Resolved: 3, Closed: 4 };

  const getStatusStyle = (status) => {
    switch (status) {
      case "Open":
        return "bg-rose-50 text-rose-600 border-rose-100";
      case "Responded":
        return "bg-blue-50 text-blue-600 border-blue-100";
      case "Resolved":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "Closed":
        return "bg-slate-100 text-slate-500 border-slate-200";
      default:
        return "bg-slate-50 text-slate-400 border-slate-100";
    }
  };

  const processedData = useMemo(() => {
    let filtered = [...disputes];
    if (filterStatus !== "All") {
      filtered = filtered.filter((item) => item.status === filterStatus);
    }
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.disputeId?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }
    return filtered.sort((a, b) => {
      const weightA = statusWeight[a.status] || 99;
      const weightB = statusWeight[b.status] || 99;
      if (weightA !== weightB) return weightA - weightB;
      return new Date(b.orderDate) - new Date(a.orderDate);
    });
  }, [disputes, filterStatus, searchTerm]);

  const totalPages = Math.ceil(processedData.length / itemsPerPage) || 1;
  const paginatedData = processedData.slice(
    (currentPage - 1) * itemsPerPage,
    (currentPage - 1) * itemsPerPage + itemsPerPage,
  );

  const resetFilters = () => {
    setSearchTerm("");
    setFilterStatus("All");
    setCurrentPage(1);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20 hide-scrollbar">
      <style>{hideScrollbarStyle}</style>

      {/* 1. TOP HEADER MODULE */}
      <div className="flex flex-col lg:flex-row justify-between items-end gap-6 mb-10 px-2">
        <div className="w-full lg:w-auto">
          <div className="flex items-center gap-4 mb-2">
            <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
              DISPUTE <span className="text-blue-600">HISTORY</span>
            </h3>
            {processedData.length > 0 && (
              <div className="bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                <span className="text-[10px] font-black text-slate-400 uppercase mr-2">
                  Results
                </span>
                <span className="text-xs font-black text-blue-600">
                  {processedData.length}
                </span>
              </div>
            )}
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
            <span className="w-6 h-px bg-slate-300" /> VIEW AND TRACK YOUR
            RESOLUTIONS
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col md:flex-row items-center gap-3 w-full lg:w-auto bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          <div className="relative flex-1 w-full md:w-64">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search ID or Product..."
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
                className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-slate-300 cursor-pointer hover:text-rose-500"
              />
            )}
          </div>

          <div className="flex gap-1 bg-slate-50 p-1 rounded-xl">
            {["All", "Open", "Resolved"].map((s) => (
              <button
                key={s}
                onClick={() => {
                  setFilterStatus(s);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${
                  filterStatus === s
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. DISPUTE TABLE / EMPTY STATE */}
      {processedData.length > 0 ? (
        <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-8 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                  Dispute Detail
                </th>
                <th className="p-8 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                  Opened On
                </th>
                <th className="p-8 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                  Status
                </th>
                <th className="p-8 text-right text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                  View
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {paginatedData.map((item) => (
                <tr
                  key={item.disputeId}
                  onClick={() => onOpenDetail(item)}
                  className="group hover:bg-slate-50/80 transition-all cursor-pointer"
                >
                  <td className="p-8">
                    <div className="flex items-center gap-6">
                      <div className="size-16 rounded-2xl overflow-hidden border-2 border-white shadow-md bg-slate-100 shrink-0">
                        <img
                          src={item.proofImagePath}
                          alt=""
                          className="size-full object-cover group-hover:scale-110 transition-transform duration-700"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <Hash size={11} className="text-blue-500" />
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            {item.disputeId?.substring(0, 8).toUpperCase()}
                          </span>
                        </div>
                        <h4 className="text-lg font-black text-slate-900 truncate uppercase tracking-tight group-hover:text-blue-600 transition-colors">
                          {item.productName || "Product Dispute"}
                        </h4>
                      </div>
                    </div>
                  </td>
                  <td className="p-8">
                    <div className="flex items-center gap-3">
                      <div className="size-9 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-white transition-colors border border-transparent group-hover:border-slate-100">
                        <Calendar size={16} />
                      </div>
                      <div>
                        <p className="text-[8px] font-black text-slate-400 uppercase mb-0.5">
                          Registration Date
                        </p>
                        <p className="text-[11px] font-black text-slate-800 uppercase">
                          {new Date(item.orderDate).toLocaleDateString(
                            "en-IN",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-8">
                    <span
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-[9px] font-black uppercase border-2 transition-all shadow-sm ${getStatusStyle(item.status)}`}
                    >
                      <div
                        className={`size-2 rounded-full ${
                          item.status === "Open"
                            ? "bg-rose-500 animate-pulse shadow-[0_0_8px_rgba(244,63,94,0.6)]"
                            : item.status === "Responded"
                              ? "bg-blue-500"
                              : item.status === "Resolved"
                                ? "bg-emerald-500"
                                : "bg-slate-400"
                        }`}
                      />
                      {item.status}
                    </span>
                  </td>
                  <td className="p-8 text-right">
                    <div className="inline-flex p-3 bg-slate-50 rounded-2xl group-hover:bg-slate-900 group-hover:text-white transition-all duration-300 border border-slate-100 shadow-sm group-hover:shadow-lg group-hover:-translate-x-2">
                      <ChevronRight size={20} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* --- EMPTY STATE BLOCK --- */
        <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 text-center px-6">
          <div className="size-24 bg-slate-50 rounded-full flex items-center justify-center mb-8 shadow-inner">
            <Scale className="size-12 text-slate-200" />
          </div>
          <h4 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
            No Disputes <span className="text-blue-600">Found</span>
          </h4>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-3 max-w-xs leading-relaxed">
            Your resolution center is clear. No active or past disputes match
            your current filters.
          </p>

          {(searchTerm || filterStatus !== "All") && (
            <button
              onClick={resetFilters}
              className="mt-10 px-8 py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl hover:bg-blue-600 transition-all shadow-xl hover:-translate-y-1 active:scale-95"
            >
              Clear All Filters
            </button>
          )}
        </div>
      )}

      {/* 3. PAGINATION FOOTER */}
      {totalPages > 1 && processedData.length > 0 && (
        <div className="flex items-center justify-between mt-12 px-8 py-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            PAGE {currentPage} OF {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:bg-white hover:border-blue-400 transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="hidden md:flex gap-1.5 px-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-11 h-11 rounded-xl text-[10px] font-black transition-all ${
                    currentPage === i + 1
                      ? "bg-slate-900 text-white shadow-xl scale-110"
                      : "bg-white text-slate-400 border border-slate-100 hover:border-slate-300"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:bg-white hover:border-blue-400 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
