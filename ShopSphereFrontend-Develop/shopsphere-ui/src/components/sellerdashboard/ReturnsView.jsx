import React, { useState, useEffect } from "react";
import {
  RotateCcw,
  Eye,
  Inbox,
  Loader2,
  Search,
  ChevronLeft,
  ChevronRight,
  Calendar,
  User,
  ShoppingBag,
  ArrowRight,
  Hash,
} from "lucide-react";
import { toast, Toaster } from "react-hot-toast";
import { returnService } from "../../services/ReturnRequest";
import { disputeService } from "../../services/DisputeService";
import ReturnDetailsModal from "../../components/sellerdashboard/modal/ReturnDetailsModal";

const ReturnsView = ({ sellerId }) => {
  const [returns, setReturns] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8; // Increased items per page since cards are smaller

  const fetchReturnsAndDisputes = async () => {
    if (!sellerId) return;
    setIsLoading(true);
    try {
      const [returnsData, disputesData] = await Promise.all([
        returnService.getReturnsBySeller(sellerId),
        disputeService.getDisputesBySeller(sellerId),
      ]);
      const sortedReturns = (returnsData || []).sort(
        (a, b) => new Date(b.requestedDate) - new Date(a.requestedDate),
      );
      setReturns(sortedReturns);
      setDisputes(disputesData || []);
    } catch (err) {
      toast.error("Sync Failed");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReturnsAndDisputes();
  }, [sellerId]);

  const handleAction = async (id, action, payload = null) => {
    setIsActionLoading(true);
    try {
      if (action === "approve") await returnService.approveReturn(id);
      else if (action === "reject") await returnService.rejectReturn(id);
      else if (action === "escalate") await returnService.escalateReturn(id);
      else if (action === "dispute")
        await disputeService.createDispute(payload);
      toast.success(`${action} processed`);
      await fetchReturnsAndDisputes();
      setSelectedReturn(null);
    } catch (err) {
      toast.error("Action failed");
    } finally {
      setIsActionLoading(false);
    }
  };

  const filteredReturns = returns.filter((item) => {
    const isCancelled =
      item.reason?.toString().trim() === "Order Cancelled: Cancelled";
    if (isCancelled) return false;
    const matchesSearch =
      item.productName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.orderRef?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      filterStatus === "All" || item.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredReturns.length / itemsPerPage);
  const currentItems = filteredReturns.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  if (isLoading)
    return (
      <div className="flex flex-col items-center justify-center py-32 opacity-50">
        <Loader2 className="size-8 animate-spin text-blue-600 mb-4" />
        <span className="text-[10px] font-black uppercase tracking-[0.3em]">
          Loading Console...
        </span>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 space-y-6 pb-10 animate-in fade-in duration-500">
      {/* <Toaster position="top-right" /> */}

      {/* COMPACT CONTROL BAR */}
      <div className="flex items-center gap-4 bg-white/80 backdrop-blur-md p-2 rounded-2xl border border-slate-200 shadow-sm sticky top-0 z-10">
        <div className="relative flex-1">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            size={16}
          />
          <input
            type="text"
            placeholder="Search IDs or Products..."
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
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <button
          onClick={fetchReturnsAndDisputes}
          className="p-3 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all active:scale-95"
        >
          <RotateCcw size={16} className="text-slate-600" />
        </button>
      </div>

      {/* COMPACT LIST */}
      <div className="grid gap-3">
        {currentItems.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-[2rem]">
            <Inbox className="mx-auto text-slate-200 mb-2" size={32} />
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
              No Records Found
            </p>
          </div>
        ) : (
          currentItems.map((item) => (
            <div
              key={item.returnId}
              onClick={() =>
                setSelectedReturn({
                  ...item,
                  hasExistingDispute: disputes.some(
                    (d) => d.orderItemId === item.orderItemId,
                  ),
                })
              }
              className="group bg-white border border-slate-100 rounded-2xl p-4 pl-6 shadow-sm hover:border-blue-200 hover:shadow-md transition-all flex items-center justify-between cursor-pointer relative overflow-hidden"
            >
              {/* Thin Status Indicator */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  item.status === "Pending"
                    ? "bg-amber-400"
                    : item.status === "Rejected"
                      ? "bg-rose-400"
                      : "bg-emerald-400"
                }`}
              />

              <div className="flex items-center gap-6 flex-1">
                <div className="size-12 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 text-slate-400 group-hover:text-blue-500 group-hover:bg-blue-50 transition-all">
                  <ShoppingBag size={20} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-1 flex-1">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[9px] font-black text-blue-600 uppercase tracking-tighter">
                        ID: {item.orderRef}
                      </span>
                      <span
                        className={`text-[8px] font-black px-2 py-0.5 rounded-md uppercase border ${
                          item.status === "Pending"
                            ? "bg-amber-50 text-amber-600 border-amber-100"
                            : "bg-slate-50 text-slate-500 border-slate-100"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 uppercase italic tracking-tight">
                      {item.productName}
                    </h4>
                  </div>

                  <div className="flex items-center gap-6 self-center">
                    <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                      <User size={12} /> {item.customerName}
                    </div>
                    <div className="flex items-center gap-2 text-[9px] font-bold text-slate-400 uppercase">
                      <Calendar size={12} />{" "}
                      {new Date(item.requestedDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-8 pl-8 border-l border-slate-50">
                <div className="text-right">
                  <p className="text-[8px] font-black text-slate-300 uppercase mb-0.5">
                    Settlement
                  </p>
                  <p className="text-lg font-black text-slate-900 italic tracking-tighter">
                    ₹{item.amount}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all transform group-hover:translate-x-1">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* COMPACT PAGINATION */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="p-2 border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-[10px] font-black italic text-slate-500">
            {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="p-2 border border-slate-200 rounded-lg disabled:opacity-30 hover:bg-slate-50"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {selectedReturn && (
        <ReturnDetailsModal
          isOpen={!!selectedReturn}
          onClose={() => setSelectedReturn(null)}
          returnData={selectedReturn}
          onAction={handleAction}
          isLoading={isActionLoading}
        />
      )}
    </div>
  );
};

export default ReturnsView;
