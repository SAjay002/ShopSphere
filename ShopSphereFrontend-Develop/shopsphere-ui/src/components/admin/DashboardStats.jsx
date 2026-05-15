import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

export const DashboardStats = ({ kpiStats, isLoading, summary }) => {
  if (isLoading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white h-32 rounded-3xl border border-slate-100 shadow-sm animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {kpiStats.map((stat, i) => (
        <div
          key={i}
          className="group bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:border-blue-200 hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300"
        >
          <p className="text-slate-400 text-[11px] font-bold uppercase tracking-wider mb-4">
            {stat.title}
          </p>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">
            {stat.value}
          </h3>
          <div className="flex items-center gap-2">
            <span
              className={`flex items-center text-[10px] font-bold px-2.5 py-1 rounded-lg ${stat.up ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}
            >
              {stat.up ? (
                <ArrowUpRight className="size-3 mr-1" />
              ) : (
                <ArrowDownRight className="size-3 mr-1" />
              )}
              {stat.trend}
            </span>
            <span className="text-slate-400 text-[10px] font-semibold uppercase">
              {stat.subtitle}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
