import { useState } from "react";
import { useSelector } from "react-redux";
import {
  Package,
  BarChart3,
  ShoppingBag,
  ListTree,
  RotateCcw,
  MessageSquareWarning,
  Settings,
  LayoutDashboard,
} from "lucide-react";
import ProductListView from "../../components/ProductListView";
import AttributeView from "../../components/AttributeView";
import InventoryView from "../../components/InventoryView";
import ReturnsView from "../../components/sellerdashboard/ReturnsView";
import DisputeListView from "../../components/sellerdashboard/DisputeListView";
import StoreProfileEditor from "../../components/StoreProfileEditor";
import { useSellerData } from "../../hooks/useSellerData";

const SellerPage = () => {
  const [activeTab, setActiveTab] = useState("products");
  const { sellerId } = useSelector((state) => state.auth);
  const { products, sellerData, isLoading, refreshData } =
    useSellerData(sellerId);

  return (
    <div className="h-screen overflow-hidden bg-[#F8FAFC] flex flex-col md:flex-row font-sans">

      {/* SIDEBAR NAV */}
      {/* UPDATED: Added md:h-full, flex-shrink-0, overflow-y-auto */}
      {/* SIDEBAR NAV */}
<nav className="w-full md:w-72 md:h-full flex-shrink-0 overflow-y-auto bg-slate-950 text-white p-3 md:p-6 flex flex-row md:flex-col gap-4 md:gap-10 border-b md:border-b-0 md:border-r border-white/5">
  
  {/* Store Brand - Made smaller on mobile */}
  <div className="flex items-center gap-2 md:gap-4 bg-white/5 p-2 md:p-4 rounded-xl md:rounded-[2rem] border border-white/10 shadow-2xl">
    <div className="flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-700 size-8 md:size-12 rounded-lg md:rounded-2xl shadow-lg shadow-blue-500/20">
      <ShoppingBag className="size-4 md:size-6 text-white" />
    </div>
    <div className="min-w-0 hidden sm:block md:block"> {/* Hidden on very small screens to save space */}
      <h2 className="text-[10px] md:text-sm font-black text-white truncate uppercase italic tracking-tighter">
        {sellerData?.storeName || "ShopSphere Vendor"}
      </h2>
      <div className="flex items-center gap-1.5 mt-0.5 md:mt-1">
        <span className="px-1.5 py-0.5 bg-amber-400 text-slate-900 text-[7px] md:text-[8px] font-black rounded-sm md:rounded-md">
          ★ {sellerData?.rating || "0.0"}
        </span>
      </div>
    </div>
  </div>

  {/* Nav Group */}
  <div className="flex flex-row md:flex-col gap-1.5 md:gap-2 flex-1 overflow-x-auto no-scrollbar">
    <p className="hidden md:block text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2 px-3">
      Terminal Menu
    </p>
    {[
      { id: "products", icon: Package, label: "Products" }, // Shortened labels for mobile
      { id: "inventory", icon: BarChart3, label: "Stock" },
      { id: "attributes", icon: ListTree, label: "Variants" },
      { id: "returns", icon: RotateCcw, label: "Returns" },
      { id: "disputes", icon: MessageSquareWarning, label: "Disputes" },
      { id: "settings", icon: Settings, label: "Config" },
    ].map((tab) => (
      <button
        key={tab.id}
        onClick={() => setActiveTab(tab.id)}
        className={`flex-shrink-0 md:flex-none flex items-center gap-2 md:gap-3 px-3 py-2 md:px-4 md:py-3.5 rounded-xl md:rounded-2xl transition-all duration-300 group ${
          activeTab === tab.id
            ? "bg-blue-600 text-white shadow-xl shadow-blue-600/20"
            : "text-slate-500 hover:text-slate-200 hover:bg-white/5"
        }`}
      >
        <tab.icon
          className={`size-4 md:size-5 transition-transform group-hover:scale-110 ${
            activeTab === tab.id ? "text-white" : "text-slate-600"
          }`}
        />
        <span className="font-black text-[9px] md:text-[11px] uppercase tracking-wider">
          {tab.label}
        </span>
      </button>
    ))}
  </div>
</nav>

      <main className="flex-1 p-6 md:p-12 overflow-y-auto no-scrollbar">
        <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">

          <div className="mb-10 flex items-center gap-4">
            <div className="p-3 bg-white rounded-2xl shadow-sm border border-slate-100">
              <LayoutDashboard className="size-5 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">
                {activeTab} <span className="text-blue-600">Console</span>
              </h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
                Operational Management Interface
              </p>
            </div>
          </div>

          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
            {activeTab === "products" && (
              <ProductListView
                products={products}
                onRefresh={refreshData}
                sellerData={sellerData}
              />
            )}
            {activeTab === "inventory" && (
              <InventoryView products={products} onRefresh={refreshData} />
            )}
            {activeTab === "attributes" && (
              <AttributeView products={products} onRefresh={refreshData} />
            )}
            {activeTab === "returns" && <ReturnsView sellerId={sellerId} />}
            {activeTab === "disputes" && (
              <DisputeListView sellerId={sellerId} />
            )}
            {activeTab === "settings" && (
              <StoreProfileEditor
                storeData={sellerData}
                onRefresh={refreshData}
                products={products}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SellerPage;