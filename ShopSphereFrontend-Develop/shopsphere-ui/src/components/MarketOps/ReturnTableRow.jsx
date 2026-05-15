import React from "react";
import { Eye, Clock, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

const ReturnTableRow = ({ item, onSelect }) => {
  // --- STATUS COLOR LOGIC ---
  const getStatusStyle = (status) => {
    switch (status) {
      case "Escalated":
        return {
          badge: "bg-rose-50 text-rose-600 border-rose-100",
          icon: <AlertTriangle className="size-3" />,
        };
      case "Requested":
        return {
          badge: "bg-amber-50 text-amber-600 border-amber-100",
          icon: <Clock className="size-3" />,
        };
      case "Approved":
        return {
          badge: "bg-emerald-50 text-emerald-600 border-emerald-100",
          icon: <CheckCircle2 className="size-3" />,
        };
      case "Rejected":
        return {
          badge: "bg-slate-100 text-slate-500 border-slate-200",
          icon: <XCircle className="size-3" />,
        };
      default:
        return {
          badge: "bg-blue-50 text-blue-600 border-blue-100",
          icon: <Clock className="size-3" />,
        };
    }
  };

  const style = getStatusStyle(item.status);

  return (
    <tr className="group hover:bg-slate-50/50 transition-all duration-200">
      <td className="p-5">
        <div className="flex flex-col">
          <p className="text-xs font-black text-slate-900 uppercase tracking-tighter italic">
            REF: {item.id?.toString().toUpperCase()}
          </p>
          <p className="text-[9px] text-slate-400 font-bold mt-0.5">
            ORDERID: {item.orderId?.toString().slice(0, 8).toUpperCase()}
          </p>
        </div>
      </td>

      <td className="p-5">
        <div className="flex flex-col">
          <p className="text-xs font-black text-slate-700 line-clamp-1 uppercase italic">
            {item.productName}
          </p>
          <p className="text-[10px] text-slate-400 font-bold mt-0.5">
            CUSTOMER: {item.customerName || "Anonymous"}
          </p>
        </div>
      </td>

      <td className="p-5">
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-[9px] font-black uppercase border transition-colors ${style.badge}`}
        >
          {style.icon}
          {item.status}
        </span>
      </td>

      <td className="p-5 text-right">
        <button
          onClick={() => onSelect(item)}
          className="p-2.5 bg-white border border-slate-200 text-slate-400 hover:text-white hover:bg-slate-900 hover:border-slate-900 rounded-xl transition-all active:scale-90 shadow-sm"
          title="View Details"
        >
          <Eye className="size-4" />
        </button>
      </td>
    </tr>
  );
};

export default ReturnTableRow;
