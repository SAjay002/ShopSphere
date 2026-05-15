import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { Truck, RotateCcw, Loader2, Filter } from "lucide-react";
import { getAllOrdersApi } from "../../services/orderApi";
import { returnService } from "../../services/ReturnRequest"; // Import the return service
import ReturnsList from "../../components/Logistics/ReturnList";
import ShipmentList from "../../components/Logistics/ShipmentList";

const LogisticsDashboard = () => {
  const [activeTab, setActiveTab] = useState("shipments");
  const [orders, setOrders] = useState([]);
  const [returnRequests, setReturnRequests] = useState([]); // New state for returns
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch both Orders and Return Requests in parallel
      const [orderData, returnData] = await Promise.all([
        getAllOrdersApi(),
        returnService.getAllReturns(),
      ]);

      setOrders(orderData);
      setReturnRequests(returnData); // This comes from your getAllReturns service
    } catch (error) {
      toast.error("Error syncing logistics data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateLocalOrder = (orderId, newStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId ? { ...o, status: newStatus } : o,
      ),
    );
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight uppercase italic">
              Logistics Hub
            </h1>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              Global Operations Control
            </p>
          </div>

          {activeTab==="shipments" && <div className="flex items-center gap-3 bg-white border border-slate-200 px-4 py-2 rounded-2xl shadow-sm w-fit">
            <Filter className="size-4 text-slate-400" />
            {<select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent text-xs font-black uppercase outline-none cursor-pointer text-slate-700"
            >
              <option value="ALL">All Status</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
            </select>}
          </div>}
        </header>

        {/* Navigation Tabs */}
        <div className="flex gap-2 mb-8 bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
          <button
            onClick={() => setActiveTab("shipments")}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
              activeTab === "shipments"
                ? "bg-slate-900 text-white shadow-lg"
                : "text-slate-400 hover:bg-slate-50"
            }`}
          >
            <Truck className="size-4" /> Operations Console
          </button>
          <button
            onClick={() => setActiveTab("returns")}
            className={`flex items-center gap-2 px-8 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${
              activeTab === "returns"
                ? "bg-slate-900 text-white shadow-lg"
                : "text-slate-400 hover:bg-slate-50"
            }`}
          >
            <RotateCcw className="size-4" /> Returns & Reverse Logistics
          </button>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-300">
            <Loader2 className="size-10 animate-spin mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em]">
              Processing Records...
            </p>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {activeTab === "shipments" ? (
              <ShipmentList
                orders={orders.filter(
                  (o) =>
                    ["Confirmed", "Shipped", "Delivered"].includes(o.status) &&
                    (statusFilter === "ALL" ||
                      o.status.toUpperCase() === statusFilter),
                )}
                onUpdate={updateLocalOrder}
              />
            ) : (
              /* Pass the returnRequests data to your ReturnsList */
              <ReturnsList orders={returnRequests} onRefresh={fetchData} />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LogisticsDashboard;
