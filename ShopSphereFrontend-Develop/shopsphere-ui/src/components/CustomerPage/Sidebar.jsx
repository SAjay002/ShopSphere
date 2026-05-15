import React from "react";
import { ShoppingBag, RotateCcw, Gavel, IndianRupee } from "lucide-react"; // Ensure IndianRupee is imported

export const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: "purchases", label: "My Purchases", icon: ShoppingBag },
    { id: "returns", label: "Returns", icon: RotateCcw },
    { id: "disputes", label: "Disputes", icon: Gavel },
    // FIX: Pass the component reference (IndianRupee), not the JSX element
    { id: "refunds", label: "Refunds", icon: IndianRupee },
  ];

  return (
    <aside className="lg:col-span-3 space-y-6">
      <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100">
        <nav className="space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all ${
                activeTab === item.id
                  ? "bg-slate-900 text-white shadow-lg shadow-slate-200 scale-105"
                  : "text-slate-400 hover:bg-slate-50"
              }`}
            >
              {/* This now works for all items because they are all component references */}
              <item.icon size={18} />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
};
