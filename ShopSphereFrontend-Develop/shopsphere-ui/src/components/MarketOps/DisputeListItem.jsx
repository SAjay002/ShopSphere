import React from "react";
import {
  AlertCircle,
  User,
  Calendar,
  ChevronRight,
  Hash,
  ArrowUpRight,
} from "lucide-react";
import DisputeStatus from "./DisputeStatus";

const DisputeListItem = ({ item, onClick }) => (
  <div
    onClick={() => onClick(item)}
    className="relative p-6 mb-3 mx-2 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer group 
               bg-white rounded-2xl
               border border-slate-100
               hover:border-slate-200
               hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] 
               hover:scale-[1.01] hover:-translate-y-1
               active:scale-[0.99] active:translate-y-0"
  >
    {/* 1. Spotlight Shimmer Effect: Subtle light that follows the group hover */}
    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-slate-50/0 via-slate-50/0 to-slate-200/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />

    <div className="relative z-10 flex flex-col md:flex-row justify-between md:items-center gap-6">
      <div className="space-y-4 flex-1">
        {/* Top Header: ID and Name */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-900 text-white px-2.5 py-1 rounded-lg shadow-sm group-hover:shadow-md transition-all">
            <Hash className="size-3 text-slate-400" />
            <span className="text-[10px] font-black tracking-tighter uppercase">
              {item.disputeId?.toString().slice(-6) || "NEW"}
            </span>
          </div>

          <h3 className="text-sm font-black text-slate-900 uppercase italic tracking-tight group-hover:tracking-normal transition-all">
            {item.productName || "Standard Dispute"}
          </h3>

          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-slate-50 rounded-md border border-slate-100 group-hover:bg-white transition-colors">
            <span className="text-[9px] font-black text-slate-400 uppercase">
              Qty
            </span>
            <span className="text-[10px] font-black text-slate-900">
              {item.quantity || 1}
            </span>
          </div>

          <DisputeStatus status={item.status} />
        </div>

        {/* 2. Glass-morphism Style Issue Box */}
        <div className="flex items-center gap-3 bg-rose-50/30 group-hover:bg-rose-50/60 w-fit px-4 py-2 rounded-2xl border border-rose-100/20 group-hover:border-rose-100/60 transition-all duration-300">
          <div className="size-2 rounded-full bg-rose-500 animate-pulse" />
          <p className="text-[11px] font-bold text-rose-600 tracking-tight italic">
            {item.issue}
          </p>
        </div>

        {/* Metadata Footer */}
        <div className="flex items-center gap-6 pt-1">
          <div className="flex items-center gap-2 group-hover:translate-x-1 transition-transform duration-300">
            <div className="size-8 rounded-full bg-slate-50 flex items-center justify-center group-hover:bg-white border border-slate-100 shadow-sm transition-all">
              <User className="size-3.5 text-slate-400 group-hover:text-slate-900" />
            </div>
            <p className="text-[10px] font-black text-slate-400 group-hover:text-slate-900 uppercase tracking-widest transition-colors">
              {item.customerName}
            </p>
          </div>

          <div className="flex items-center gap-2 border-l pl-6 border-slate-100">
            <Calendar className="size-3.5 text-slate-300" />
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              {new Date(item.orderDate).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>

      {/* 3. The "Action" Reveal */}
      <div className="flex items-center gap-3">
        <button
          className="relative overflow-hidden px-8 py-3 bg-white border-2 border-slate-900 text-slate-900 text-[10px] font-black uppercase tracking-[0.2em] rounded-2xl 
                           group-hover:bg-slate-900 group-hover:text-white transition-all duration-300 flex items-center gap-2 group/btn"
        >
          <span className="relative z-10">Investigate</span>
          <ArrowUpRight className="size-3.5 relative z-10 group-hover:rotate-45 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
        </button>
      </div>
    </div>
  </div>
);

export default DisputeListItem;
