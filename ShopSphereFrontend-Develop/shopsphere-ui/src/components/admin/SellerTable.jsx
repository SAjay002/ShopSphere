import React from "react";
import { Search, TrendingUp } from "lucide-react";

export const SellerTable = ({
  sellerSearch,
  setSellerSearch,
  gmvSortOrder,
  setGmvSortOrder,
  filteredSellers,
}) => {
  return (
    <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-[520px] flex flex-col">
      <div className="p-6 border-b border-slate-50 flex justify-between items-center">
        <h4 className="font-bold text-slate-900">Seller Performance</h4>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search sellers..."
              className="pl-9 pr-4 py-2 bg-slate-100/50 border-none rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500/10 w-48"
              value={sellerSearch}
              onChange={(e) => setSellerSearch(e.target.value)}
            />
          </div>
          <button
            onClick={() =>
              setGmvSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))
            }
            className="p-2 bg-slate-50 rounded-lg hover:bg-slate-100 transition-all"
          >
            <TrendingUp
              className={`size-4 ${gmvSortOrder === "asc" ? "rotate-180 text-emerald-500" : "text-blue-500"}`}
            />
          </button>
        </div>
      </div>
      <div className="overflow-y-auto flex-grow custom-scrollbar">
        <table className="w-full text-left">
          <thead className="sticky top-0 bg-white/90 backdrop-blur-sm z-10">
            <tr>
              {["Seller", "Orders", "GMV", "Cancel %", "Return %"].map((h) => (
                <th
                  key={h}
                  className="p-5 text-[10px] font-bold uppercase tracking-widest text-slate-400 border-b border-slate-50"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredSellers.map((row) => (
              <tr
                key={row.id}
                className="hover:bg-blue-50/30 transition-colors group"
              >
                <td className="p-5">
                  <div className="flex flex-col">
                    <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600">
                      {row.sellerName}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      #{row.id}
                    </span>
                  </div>
                </td>
                <td className="p-5 text-sm font-medium text-slate-500">
                  {row.orders}
                </td>
                <td className="p-5 text-sm font-bold text-slate-900">
                  ₹{row.gmv.toLocaleString("en-IN")}
                </td>
                {/* UPDATED: Added .toFixed(2) to the cancellation rate */}
                <td
                  className={`p-5 text-xs font-bold ${row.cancelRate > 5 ? "text-rose-500" : "text-slate-400"}`}
                >
                  {Number(row.cancelRate).toFixed(2)}%
                </td>
                {/* UPDATED: Added .toFixed(2) to the return rate as well for consistency */}
                <td className="p-5 text-sm font-bold text-slate-600">
                  {Number(row.returnRate).toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
