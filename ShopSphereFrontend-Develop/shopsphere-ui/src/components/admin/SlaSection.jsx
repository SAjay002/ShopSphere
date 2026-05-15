import React from "react";
import { ChevronRight } from "lucide-react";

export const SlaSection = ({ slaReport, navigate, dateRange }) => {
  if (!slaReport) return null;

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col justify-between h-[520px]">
      <div>
        <h4 className="text-lg font-bold text-slate-900 mb-8">
          Logistics & SLA
        </h4>
        <div className="space-y-10">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-1">
              Avg Delivery Time
            </p>
            <p className="text-4xl font-bold text-slate-900">
              {slaReport.avgDeliveryDays.toFixed(1)}{" "}
              <span className="text-sm text-slate-400">Days</span>
            </p>
          </div>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between mb-2.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase">
                  On-Time Delivery
                </p>
                <span className="text-emerald-600 font-bold text-xs">
                  {slaReport.onTimeDeliveryRate}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${slaReport.onTimeDeliveryRate}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-2.5">
                <p className="text-[11px] font-bold text-slate-500 uppercase">
                  Delayed Orders
                </p>
                <span className="text-rose-600 font-bold text-xs">
                  {slaReport.delayedDeliveryRate}%
                </span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 transition-all"
                  style={{ width: `${slaReport.delayedDeliveryRate}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();

          // 1. Ensure dateRange exists to avoid "undefined" in URL
          const fromDate = dateRange?.from || "";
          const toDate = dateRange?.to || "";

          // 2. Use the exact path defined in your AppRoutes
          // Based on your component name, ensure this path is correct
          navigate(`/admin/reports/sla-details?from=${fromDate}&to=${toDate}`);
        }}
        className="w-full group flex items-center justify-center gap-2 py-4 bg-slate-900 text-white rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-blue-600 transition-all"
      >
        Full SLA Audit
        <ChevronRight className="size-4 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
};
