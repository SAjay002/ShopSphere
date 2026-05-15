import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  Search,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import DisputeListItem from "./DisputeListItem";
import DisputeDetailModal from "./DisputeDetailModal";

const DisputeManager = ({
  data = [],
  onResolve,
  onRespond,
  onCloseDispute,
}) => {
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [filterStatus, setFilterStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Logic: Filter and Search
  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesStatus =
        filterStatus === "All" || item.status === filterStatus;
      const matchesSearch =
        item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.disputeId?.toString().includes(searchTerm);

      return matchesStatus && matchesSearch;
    });
  }, [data, filterStatus, searchTerm]);

  // --- PAGINATION LOGIC ---
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredData.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredData, currentPage]);

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const statuses = ["All", "Open", "Resolved", "Closed", "Responded"];

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
      {/* Header Section */}
      <div className="p-6 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-lg font-black tracking-tight flex items-center gap-2 text-slate-900">
            <ShieldAlert className="size-5 text-red-500 animate-pulse" />
            Market Disputes
          </h4>
          <span className="text-[10px] font-black bg-white border border-slate-200 text-slate-600 px-3 py-1 rounded-full uppercase">
            {filteredData.length} Cases Found
          </span>
        </div>

        {/* User-Friendly Filter & Search Bar */}
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search product, customer, or ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1); // Reset to page 1 on search
              }}
              className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs font-medium focus:ring-2 ring-slate-900 outline-none transition-all shadow-sm"
            />
            {searchTerm && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          <div className="flex gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            {statuses.map((status) => (
              <button
                key={status}
                onClick={() => {
                  setFilterStatus(status);
                  setCurrentPage(1); // Reset to page 1 on filter
                }}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                  filterStatus === status
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* List Body */}
      <div className="flex-1 overflow-y-auto">
        {paginatedData.length === 0 ? (
          <div className="p-20 text-center flex flex-col items-center">
            <div className="bg-slate-50 p-6 rounded-full mb-4">
              <CheckCircle2 className="size-12 text-slate-200" />
            </div>
            <p className="font-black uppercase text-[10px] text-slate-400 tracking-[0.2em]">
              {searchTerm ? "No matches found" : "No active disputes"}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {paginatedData.map((item) => (
              <DisputeListItem
                key={item.disputeId}
                item={item}
                onClick={setSelectedDispute}
              />
            ))}
          </div>
        )}
      </div>

      {/* --- PAGINATION FOOTER --- */}
      {totalPages > 1 && (
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-100 transition-all"
            >
              <ChevronLeft className="size-4 text-slate-600" />
            </button>

            <div className="flex gap-1 px-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-xl text-[10px] font-black transition-all ${
                    currentPage === i + 1
                      ? "bg-slate-900 text-white shadow-md"
                      : "bg-white text-slate-400 border border-slate-100 hover:bg-slate-50"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-100 transition-all"
            >
              <ChevronRight className="size-4 text-slate-600" />
            </button>
          </div>
        </div>
      )}

      {selectedDispute && (
        <DisputeDetailModal
          item={selectedDispute}
          onClose={() => setSelectedDispute(null)}
          onResolve={onResolve}
          onRespond={onRespond}
          onCloseDispute={onCloseDispute}
        />
      )}
    </div>
  );
};

export default DisputeManager;
