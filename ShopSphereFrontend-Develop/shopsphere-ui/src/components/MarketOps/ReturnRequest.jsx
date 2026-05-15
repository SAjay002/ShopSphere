import React, { useState, useMemo } from "react";
import { ShieldAlert, Search, ChevronLeft, ChevronRight } from "lucide-react";
import ReturnTableRow from "./ReturnTableRow";
import ReturnDetailModal from "./ReturnDetailModal";

const ReturnRequests = ({ data, onProcess }) => {
  const [filterStatus, setFilterStatus] = useState("Escalated");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRequest, setSelectedRequest] = useState(null);

  // --- PAGINATION STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // --- STATUS COLOR HELPER ---
  const getStatusTheme = (status) => {
    switch (status) {
      case "Escalated":
        return {
          text: "text-rose-600",
          bg: "bg-rose-50",
          border: "border-rose-100",
          icon: "text-rose-500",
        };
      case "Requested":
        return {
          text: "text-amber-600",
          bg: "bg-amber-50",
          border: "border-amber-100",
          icon: "text-amber-500",
        };
      case "Approved":
        return {
          text: "text-emerald-600",
          bg: "bg-emerald-50",
          border: "border-emerald-100",
          icon: "text-emerald-500",
        };
      case "Rejected":
        return {
          text: "text-slate-600",
          bg: "bg-slate-100",
          border: "border-slate-200",
          icon: "text-slate-400",
        };
      default:
        return {
          text: "text-blue-600",
          bg: "bg-blue-50",
          border: "border-blue-100",
          icon: "text-blue-400",
        };
    }
  };

  const theme = getStatusTheme(filterStatus);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesStatus =
        filterStatus === "ALL" ? true : item.status === filterStatus;
      const matchesSearch =
        item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id?.toLowerCase().includes(searchTerm.toLowerCase());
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

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
      {/* HEADER & FILTERS */}
      <div className="p-6 bg-slate-50/50 border-b border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Dynamic Icon Color */}
            <div
              className={`p-3 rounded-2xl ${theme.bg} border ${theme.border} transition-colors duration-300`}
            >
              <ShieldAlert
                className={`size-6 ${theme.icon} ${filterStatus === "Escalated" ? "animate-pulse" : ""}`}
              />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-900 uppercase italic tracking-tighter">
                Return Audit
              </h4>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-2">
                Filter:{" "}
                <span
                  className={`px-2 py-0.5 rounded-md font-black ${theme.bg} ${theme.text} border ${theme.border}`}
                >
                  {filterStatus}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search requests..."
                className="pl-8 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-[10px] font-bold focus:ring-2 focus:ring-slate-900 outline-none w-48 shadow-sm transition-all"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 bg-white border-2 rounded-xl text-[10px] font-black uppercase cursor-pointer transition-all hover:border-slate-400 outline-none ${theme.border}`}
            >
              <option value="Requested">Requested (New)</option>
              <option value="Escalated">Escalated (Urgent)</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
              <option value="ALL">All Records</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/30 border-b border-slate-100">
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Reference
              </th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Product & Customer
              </th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Status
              </th>
              <th className="p-5 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Action
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {paginatedData.length > 0 ? (
              paginatedData.map((item) => (
                <ReturnTableRow
                  key={item.orderId}
                  item={item}
                  onSelect={setSelectedRequest}
                />
              ))
            ) : (
              <tr>
                <td colSpan="4" className="p-32 text-center">
                  <div className="flex flex-col items-center gap-3">
                    <ShieldAlert className="size-10 text-slate-100" />
                    <p className="text-slate-300 font-black uppercase text-[10px] tracking-[0.3em]">
                      No {filterStatus.toLowerCase()} records found
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* --- PAGINATION FOOTER --- */}
      {totalPages > 1 && (
        <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] pl-2">
            Showing{" "}
            <span className="text-slate-900">{paginatedData.length}</span> of{" "}
            {filteredData.length} records
          </p>
          <div className="flex items-center gap-1.5 pr-2">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-50 transition-all active:scale-90 shadow-sm"
            >
              <ChevronLeft className="size-4 text-slate-600" />
            </button>

            <div className="flex gap-1.5 px-2">
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentPage(i + 1)}
                  className={`w-8 h-8 rounded-xl text-[10px] font-black transition-all active:scale-95 ${
                    currentPage === i + 1
                      ? "bg-slate-900 text-white shadow-lg shadow-slate-200"
                      : "bg-white text-slate-400 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-slate-200 bg-white disabled:opacity-30 hover:bg-slate-50 transition-all active:scale-90 shadow-sm"
            >
              <ChevronRight className="size-4 text-slate-600" />
            </button>
          </div>
        </div>
      )}

      {selectedRequest && (
        <ReturnDetailModal
          item={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onAction={onProcess}
        />
      )}
    </div>
  );
};

export default ReturnRequests;
