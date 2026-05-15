import React from "react";
import { ArrowUpRight, ArrowDownRight, Package } from "lucide-react";

export const KpiCard = ({ title, value, up, color }) => {
  const themes = {
    blue: "text-blue-600 bg-blue-50 border-blue-100",
    indigo: "text-indigo-600 bg-indigo-50 border-indigo-100",
    rose: "text-rose-600 bg-rose-50 border-rose-100",
    amber: "text-amber-600 bg-amber-50 border-amber-100",
  };
  return (
    <div className="bg-white p-6 rounded-[24px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
      <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
        {title}
      </p>
      <div className="flex items-end justify-between">
        <h3 className="text-2xl font-black text-slate-900">{value}</h3>
        <div
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-black uppercase border ${themes[color]}`}
        >
          {up ? (
            <ArrowUpRight className="size-3" />
          ) : (
            <ArrowDownRight className="size-3" />
          )}
          {up ? "Growth" : "Decline"}
        </div>
      </div>
    </div>
  );
};

export const OrderRow = ({ item, statusStyle }) => (
  <tr className="hover:bg-blue-50/30 transition-colors group">
    <td className="p-5">
      <div className="flex flex-col">
        <span className="text-xs font-black text-slate-800 uppercase">
          #{item.orderItemId}
        </span>
        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
          Order: #{item.orderId}
        </span>
      </div>
    </td>
    <td className="p-5">
      <div className="flex items-center gap-3">
        <div className="size-9 bg-slate-100 rounded-xl flex items-center justify-center">
          <Package className="size-4 text-slate-400" />
        </div>
        <span className="text-sm font-black text-slate-800 line-clamp-1">
          {item.productName}
        </span>
      </div>
    </td>
    <td className="p-5 text-sm font-black text-slate-900">
      ₹{item.price?.toLocaleString("en-IN")}
    </td>
    <td className="p-5 text-xs text-slate-500 font-bold uppercase">
      {new Date(item.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })}
    </td>
    <td className="p-5 text-right">
      <span
        className={`inline-flex px-4 py-1.5 rounded-xl text-[10px] font-black uppercase border shadow-sm ${statusStyle(item.status)}`}
      >
        {item.status}
      </span>
    </td>
  </tr>
);
