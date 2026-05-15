import React from "react";
import {
  CreditCard,
  Activity,
  TrendingUp,
  ShieldAlert,
  RotateCcw,
} from "lucide-react";

const SidebarStats = ({ allPayments, activeTab }) => {
  // Helper to get counts for different statuses
  const getCount = (statusArr) =>
    allPayments.filter((p) => statusArr.includes(p.status)).length;

  const totalProcessed = getCount(["Confirmed", "Delivered", "Shipped"]);
  const pendingActions = getCount(["Pending", "Disputed", "Return Requested"]);

  return (
    <div className="space-y-6">
      {/* 1. Main System Health Card */}
      <div className="bg-slate-900 rounded-3xl p-6 shadow-xl text-white relative overflow-hidden">
        <Activity className="absolute -right-4 -bottom-4 size-24 text-white/5 -rotate-12" />
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-8 flex items-center gap-2 text-slate-400">
          <TrendingUp className="size-3 text-emerald-400" /> Operational Health
        </h3>

        <div className="space-y-4 relative z-10">
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/10">
            <div>
              <p className="text-[8px] font-black uppercase text-slate-500">
                Processed
              </p>
              <p className="text-lg font-black">
                {totalProcessed.toString().padStart(2, "0")}
              </p>
            </div>
            <div>
              <p className="text-[8px] font-black uppercase text-slate-500">
                Action Req.
              </p>
              <p className="text-lg font-black text-orange-400">
                {pendingActions.toString().padStart(2, "0")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Detailed Status Breakdown */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
        <p className="text-[9px] font-black text-slate-400 uppercase mb-4 tracking-widest">
          Global Inventory Status
        </p>

        <div className="space-y-1">
          <StatRow
            label="Confirmed"
            count={getCount(["Confirmed"])}
            color="bg-emerald-500"
          />
          <StatRow
            label="Pending"
            count={getCount(["Pending"])}
            color="bg-amber-400"
          />
          <StatRow
            label="In Transit"
            count={getCount(["Shipped"])}
            color="bg-blue-400"
          />
          <StatRow
            label="Delivered"
            count={getCount(["Delivered"])}
            color="bg-indigo-500"
          />
        </div>
      </div>
    </div>
  );
};

// Reusable Row Component
const StatRow = ({ label, count, color, isCritical, icon }) => (
  <div
    className={`flex items-center justify-between py-2 px-2 rounded-lg transition-all ${isCritical ? "bg-slate-50 ring-1 ring-slate-100" : ""}`}
  >
    <div className="flex items-center gap-2">
      {icon ? (
        <span className={isCritical ? "text-slate-900" : "text-slate-400"}>
          {icon}
        </span>
      ) : (
        <div className={`size-1.5 rounded-full ${color}`} />
      )}
      <span
        className={`text-[10px] font-bold uppercase tracking-tight ${isCritical ? "text-slate-900" : "text-slate-500"}`}
      >
        {label}
      </span>
    </div>
    <span
      className={`text-xs font-black ${isCritical ? "text-slate-900 scale-110" : "text-slate-600"}`}
    >
      {count.toString().padStart(2, "0")}
    </span>
  </div>
);

export default SidebarStats;
