import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// Added default empty arrays to prevent .map() or Recharts crashes on initial load
const DashboardCharts = ({ salesTrend = [], categorySales = [] }) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
    <div className="lg:col-span-2 bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
      <h4 className="text-lg font-black mb-8 text-slate-800">Revenue Trend</h4>
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {/* Recharts safely handles empty arrays if salesTrend is [] */}
          <AreaChart data={salesTrend}>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="date"
              tickFormatter={(str) =>
                str
                  ? new Date(str).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })
                  : ""
              }
              tick={{ fontSize: 11, fontWeight: 700, fill: "#64748b" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              labelFormatter={(v) =>
                v
                  ? new Date(v).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : ""
              }
              contentStyle={{
                borderRadius: "16px",
                border: "none",
                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                fontWeight: "bold",
              }}
            />
            <Area
              connectNulls
              type="monotone"
              dataKey="amount"
              stroke="#2563eb"
              strokeWidth={4}
              fillOpacity={0.1}
              fill="#2563eb"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm">
      <h4 className="text-lg font-black mb-8 text-slate-800">Category Sales</h4>
      <div className="space-y-7">
        {/* Using optional chaining and fallback to ensure map never runs on undefined */}
        {(categorySales || []).map((cat, i) => (
          <div key={i}>
            <div className="flex justify-between text-[11px] font-black uppercase mb-2 text-slate-500">
              <span>{cat?.label}</span>
              <span className="text-slate-900">{cat?.amount}</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-500"
                style={{ width: `${cat?.percent || 0}%` }}
              ></div>
            </div>
          </div>
        ))}

        {/* Helper for empty state */}
        {(!categorySales || categorySales.length === 0) && (
          <div className="h-40 flex items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-widest">
            No Category Data
          </div>
        )}
      </div>
    </div>
  </div>
);

export default DashboardCharts;
