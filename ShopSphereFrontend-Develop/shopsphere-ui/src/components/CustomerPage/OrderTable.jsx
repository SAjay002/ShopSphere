import React, { useState, useMemo } from "react";
import {
  ChevronRight,
  Clock,
  Receipt,
  Search,
  ChevronLeft,
  Filter,
  Package,
} from "lucide-react";

const orderTableStyles = `
  .hide-scrollbar::-webkit-scrollbar { display: none !important; }
  .hide-scrollbar { -ms-overflow-style: none !important; scrollbar-width: none !important; }
  
  .order-grid-layout {
    display: grid;
    grid-template-columns: 1.5fr 1.2fr 1fr 1fr 0.8fr;
    align-items: center;
  }
`;

export const OrderTable = ({ orders, onOpen, isCancelled, isReturnable }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // 1. IMPROVED FILTER LOGIC
  const filteredOrders = useMemo(() => {
    return (
      orders?.filter((order) => {
        const matchesSearch = order.orderId
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

        if (filterStatus === "All") return matchesSearch;

        const orderStatus = order.status?.trim();

        if (filterStatus === "Confirmed") {
          return (
            matchesSearch &&
            (orderStatus === "Pending" || orderStatus === "Confirmed")
          );
        }

        return matchesSearch && orderStatus === filterStatus;
      }) || []
    );
  }, [orders, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const currentItems = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  // 2. STATUS COLOR MAPPING
  const getStatusStyles = (rawStatus) => {
    const status = rawStatus === "Pending" ? "Confirmed" : rawStatus;

    switch (status) {
      case "Confirmed":
        return "bg-emerald-50 text-emerald-600 border-emerald-100";
      case "Shipped":
        return "bg-blue-50 text-blue-600 border-blue-100";
      case "Delivered":
        return "bg-purple-50 text-purple-600 border-purple-100";
      case "Cancelled":
        return "bg-rose-50 text-rose-600 border-rose-100";
      default:
        return "bg-slate-50 text-slate-600 border-slate-100";
    }
  };

  return (
    <div className="space-y-6 hide-scrollbar">
      <style>{orderTableStyles}</style>

      {/* HEADER & SEARCH MODULE - Always Visible */}
      <div className="flex flex-col lg:flex-row justify-between items-end gap-6 px-2">
        <div>
          <h3 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
            ORDER <span className="text-blue-600">HISTORY</span>
          </h3>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 flex items-center gap-2">
            <span className="w-6 h-px bg-slate-300" /> TRACK RECENT PURCHASES
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-3 w-full lg:w-auto bg-white p-2 rounded-2xl border border-slate-100 shadow-sm">
          {/* SEARCH BAR */}
          <div className="relative w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="SEARCH ID..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border-none rounded-xl text-xs font-bold uppercase outline-none focus:ring-2 ring-blue-500/10"
            />
          </div>

          {/* STATUS FILTER */}
          <div className="relative w-full md:w-44">
            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 size-3.5 text-slate-400 pointer-events-none" />
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-8 py-3.5 bg-slate-50 border-none rounded-xl text-[10px] font-black uppercase appearance-none cursor-pointer outline-none"
            >
              <option value="All">ALL STATUS</option>
              <option value="Confirmed">CONFIRMED</option>
              <option value="Shipped">SHIPPED</option>
              <option value="Delivered">DELIVERED</option>
              <option value="Cancelled">CANCELLED</option>
            </select>
            <ChevronRight
              size={14}
              className="absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-slate-400 pointer-events-none"
            />
          </div>
        </div>
      </div>

      {/* CONDITIONAL CONTENT AREA */}
      {!orders || orders.length === 0 ? (
        <div className="bg-white rounded-[2.5rem] p-24 text-center border border-slate-100 shadow-sm flex flex-col items-center">
          <Package className="mx-auto size-12 text-slate-200 mb-4" />
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">
            No order history found
          </h3>
        </div>
      ) : (
        <>
          {/* GRID TABLE */}
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden">
            <div className="order-grid-layout bg-slate-50/50 border-b border-slate-100 px-8 py-5">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Reference
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Date
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Status
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                Total
              </span>
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">
                Action
              </span>
            </div>

            <div className="divide-y divide-slate-50">
              {currentItems.map((order) => {
                const rawStatus = order.status || "Pending";
                const displayStatus =
                  rawStatus === "Pending" ? "Confirmed" : rawStatus;

                return (
                  <div
                    key={order.orderId}
                    className="order-grid-layout px-8 py-7 group hover:bg-slate-50/80 transition-all"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-900 group-hover:text-blue-600 transition-colors">
                        #{order.orderId?.substring(0, 8).toUpperCase()}
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                        Verified
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-100 rounded-lg text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                        <Clock size={14} />
                      </div>
                      <span className="text-xs font-black text-slate-700 uppercase">
                        {new Date(
                          order.orderDate || order.createdAt,
                        ).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>

                    <div>
                      <span
                        className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase border-2 tracking-wider ${getStatusStyles(rawStatus)}`}
                      >
                        {displayStatus}
                      </span>
                    </div>

                    <span className="text-base font-black text-slate-900 italic">
                      ₹{order.totalAmount?.toLocaleString("en-IN")}
                    </span>

                    <div className="text-right">
                      <button
                        onClick={() => onOpen(order)}
                        className="bg-white border border-slate-200 text-slate-900 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase hover:bg-slate-900 hover:text-white transition-all shadow-sm active:scale-95"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-8 py-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {currentPage} / {totalPages} PAGES
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:border-blue-400 transition-all"
                >
                  <ChevronLeft size={18} />
                </button>
                <div className="flex gap-1 px-2">
                  {[...Array(totalPages)].map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentPage(i + 1)}
                      className={`w-10 h-10 rounded-xl text-[10px] font-black transition-all ${currentPage === i + 1 ? "bg-slate-900 text-white shadow-lg" : "bg-white text-slate-400 border border-slate-100"}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 disabled:opacity-20 hover:border-blue-400 transition-all"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
