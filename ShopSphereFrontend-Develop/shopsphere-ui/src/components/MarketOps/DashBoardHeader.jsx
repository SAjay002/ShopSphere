import React from "react";
import {
  LayoutDashboard,
  ShieldAlert,
  RotateCcw,
  Banknote,
} from "lucide-react";

const DashboardHeader = ({
  activeTab,
  setActiveTab,
  disputeCount,
  returnCount,
  refundCount,
}) => {
  const tabs = [
    {
      id: "PAYMENTS",
      label: "All Orders",
      icon: LayoutDashboard,
      color: "bg-slate-900",
    },
    {
      id: "DISPUTES",
      label: `Disputes ${disputeCount > 0 ? `(${disputeCount})` : ""}`,
      icon: ShieldAlert,
      color: "bg-red-600",
    },
    {
      id: "RETURNS",
      label: `Returns ${returnCount > 0 ? `(${returnCount})` : ""}`,
      icon: RotateCcw,
      color: "bg-orange-600",
    },
    {
      id: "REFUNDS",
      label: `Refunds ${refundCount > 0 ? `(${refundCount})` : ""}`,
      icon: Banknote,
      color: "bg-purple-600",
    },
  ];

  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
      <div>
        <h1 className="text-3xl font-black tracking-tight uppercase italic">
          Market Ops
        </h1>
        <p className="text-slate-500 text-[10px] font-bold mt-1 tracking-[0.2em] uppercase">
          Operations Control Center
        </p>
      </div>

      <div className="flex bg-white p-1 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto max-w-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? `${tab.color} text-white shadow-lg`
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            <tab.icon className="size-3" />
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DashboardHeader;
