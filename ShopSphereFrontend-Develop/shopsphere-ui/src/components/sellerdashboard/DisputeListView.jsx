import React, { useState, useEffect } from "react";
import {
  RotateCcw,
  Search,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Inbox,
  ArrowRight,
  User,
  ShoppingBag,
  Hash,
  Calendar,
  ShieldAlert,
} from "lucide-react";
import { disputeService } from "../../services/DisputeService";
import { DisputeDetailsModal } from "../CustomerPage/modals/DisputeDetailsModal";

const DisputeListView = ({ sellerId }) => {
  const [disputes, setDisputes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const itemsPerPage = 8; // Increased density

  const getStatusName = (status) => {
    if (typeof status === "string") return status;
    const statuses = { 1: "Open", 2: "Responded", 3: "Resolved", 4: "Closed" };
    return statuses[status] || "Open";
  };

  const getStatusStyles = (status) => {
    const name = getStatusName(status).toLowerCase();
    if (name.includes("open"))
      return "bg-amber-50 text-amber-600 border-amber-100";
    if (name.includes("respond"))
      return "bg-blue-50 text-blue-600 border-blue-100";
    if (name.includes("resolv"))
      return "bg-emerald-50 text-emerald-600 border-emerald-100";
    return "bg-slate-50 text-slate-400 border-slate-100";
  };

  const fetchDisputes = async () => {
    if (!sellerId) return;
    setIsLoading(true);
    try {
      const data = await disputeService.getDisputesBySeller(sellerId);
      setDisputes(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDisputes();
  }, [sellerId]);

  const filteredDisputes = disputes.filter((d) => {
    const matchesSearch =
      d.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.disputeId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "All" || getStatusName(d.status) === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredDisputes.length / itemsPerPage);
  const currentItems = filteredDisputes.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center py-32 opacity-50">
        <Loader2 className="size-8 animate-spin text-blue-600 mb-4" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em]">
          Syncing Dispute Records...
        </span>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 space-y-6 pb-10 animate-in fade-in duration-500">
      {/* CONSOLE CONTROL BAR */}
      <div className="flex items-center gap-4 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search Dispute ID or Item..."
            className="w-full pl-11 pr-4 py-3 bg-slate-50 rounded-xl text-xs font-bold outline-none border border-transparent focus:border-blue-200 transition-all"
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
        <select
          className="bg-slate-900 text-white px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="All">Filter Status</option>
          <option value="Open">Open</option>
          <option value="Responded">Responded</option>
          <option value="Resolved">Resolved</option>
        </select>
        <button
          onClick={fetchDisputes}
          className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all active:scale-95"
        >
          <RotateCcw size={16} className="text-slate-600" />
        </button>
      </div>

      {/* COMPACT DISPUTE LIST */}
      <div className="grid gap-3">
        {currentItems.length === 0 ? (
          <div className="py-24 text-center border-2 border-dashed border-slate-100 rounded-[2rem]">
            <ShieldAlert className="mx-auto text-slate-100 mb-3" size={40} />
            <p className="text-[10px] font-black uppercase text-slate-300 tracking-widest">
              No Active Disputes
            </p>
          </div>
        ) : (
          currentItems.map((dispute) => (
            <div
              key={dispute.disputeId}
              onClick={() => setSelectedDispute(dispute)}
              className="group bg-white border border-slate-100 rounded-2xl p-4 pl-6 shadow-sm hover:border-blue-200 hover:shadow-md transition-all flex items-center justify-between cursor-pointer relative overflow-hidden"
            >
              {/* Vertical Status Indicator */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  getStatusName(dispute.status) === "Open"
                    ? "bg-amber-400"
                    : "bg-emerald-400"
                }`}
              />

              <div className="flex items-center gap-6 flex-1">
                <div className="size-12 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
                  <ShieldAlert size={20} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 flex-1">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <div className="flex items-center gap-1 text-[9px] font-black text-blue-600 uppercase tracking-tighter">
                        <Hash size={10} /> {dispute.disputeId?.slice(-6)}
                      </div>
                      <span
                        className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase border ${getStatusStyles(dispute.status)}`}
                      >
                        {getStatusName(dispute.status)}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-tight group-hover:text-blue-600 transition-colors">
                      "
                      {dispute.issue.length > 60
                        ? dispute.issue.substring(0, 60) + "..."
                        : dispute.issue}
                      "
                    </h4>
                  </div>

                  <div className="flex items-center gap-6 self-center">
                    <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                      <ShoppingBag size={12} className="text-slate-300" />
                      <span className="truncate max-w-[120px]">
                        {dispute.productName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                      <User size={12} className="text-slate-300" />{" "}
                      {dispute.raisedBy}
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Area */}
              <div className="flex items-center gap-8 pl-8 border-l border-slate-50">
                <div className="text-right hidden sm:block">
                  <p className="text-[8px] font-black text-slate-300 uppercase mb-0.5">
                    Response
                  </p>
                  <p
                    className={`text-[10px] font-black uppercase italic ${dispute.resolvedByInfo === "Pending" ? "text-slate-400" : "text-emerald-500"}`}
                  >
                    {dispute.resolvedByInfo === "Pending"
                      ? "Waiting"
                      : "Finalized"}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all transform group-hover:rotate-45">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* COMPACT PAGINATION */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-6 pt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="p-2.5 border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-all"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              Page
            </span>
            <span className="px-3 py-1 bg-slate-900 text-white rounded-lg text-xs font-black italic">
              {currentPage} / {totalPages}
            </span>
          </div>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="p-2.5 border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50 transition-all"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* MODAL */}
      <DisputeDetailsModal
        isOpen={!!selectedDispute}
        data={selectedDispute}
        onClose={() => setSelectedDispute(null)}
      />
    </div>
  );
};

export default DisputeListView;
