import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import toast, { Toaster } from "react-hot-toast";
import {
  RefreshCw,
  TrendingUp,
  Filter,
  ChevronLeft,
  ChevronRight,
  Calendar, // Added for date UI
} from "lucide-react";

// Service Imports
import { adminService } from "../../services/AdminService";

// Component Imports
import {
  KpiCard,
  OrderRow,
} from "../../components/sellerdashboard/DashboardComponents";
import DashboardCharts from "../../components/sellerdashboard/DashboardCharts";

const SellerDashboard = () => {
  const { sellerId } = useSelector((state) => state.auth);
  const sellerID = sellerId;

  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("All");

  // --- UPDATED: Added setter for dateRange to allow customization ---
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setDate(new Date().getDate() - 30))
      .toISOString()
      .split("T")[0],
    to: new Date().toISOString().split("T")[0],
  });

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminService.getSellerDashboardData(
        sellerID,
        dateRange.from,
        dateRange.to,
      );
      setDashboardData(data);
    } catch (err) {
      toast.error("Sync failed");
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [sellerID, dateRange]); // dateRange is now a dynamic dependency

  useEffect(() => {
    if (sellerID) fetchDashboard();
  }, [fetchDashboard, sellerID]);

  const processedItems = useMemo(() => {
    let items = dashboardData?.recentOrders || [];
    if (statusFilter !== "All")
      items = items.filter((i) => i.status === statusFilter);
    return [...items].sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [dashboardData, statusFilter]);

  const kpis = dashboardData?.kpis || {};
  const totalPages = Math.max(1, Math.ceil(processedItems.length / 8));

  if (loading && !dashboardData)
    return (
      <div className="h-screen flex items-center justify-center bg-[#f8fafc]">
        <RefreshCw className="animate-spin text-blue-600 size-10" />
      </div>
    );

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] p-4 md:p-8 font-sans text-slate-900">
      {/* <Toaster position="top-right" /> */}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-black mb-1 flex items-center gap-3">
            <TrendingUp className="text-blue-600" /> Store Performance
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Monitoring seller ID: {sellerID}
          </p>
        </div>

        {/* --- NEW: Date Range Customization UI --- */}
        <div className="flex items-center gap-3 bg-white p-2 rounded-[20px] border border-slate-200 shadow-sm transition-all hover:border-blue-200">
          <div className="flex items-center gap-2 px-4 border-r border-slate-100">
            <Calendar className="size-3 text-slate-400" />
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, from: e.target.value }))
              }
              className="text-[10px] font-black uppercase bg-transparent border-none focus:ring-0 p-0 text-slate-600 cursor-pointer"
            />
          </div>
          <div className="flex items-center gap-2 px-4">
            <span className="text-[10px] font-black uppercase text-slate-300">
              To
            </span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, to: e.target.value }))
              }
              className="text-[10px] font-black uppercase bg-transparent border-none focus:ring-0 p-0 text-slate-600 cursor-pointer"
            />
          </div>
          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="p-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all shadow-md shadow-blue-100 disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard
          title="Total Revenue"
          value={kpis.totalSales || 0}
          up={true}
          color="blue"
        />
        <KpiCard
          title="Orders"
          value={kpis.totalOrders || 0}
          up={true}
          color="indigo"
        />
        <KpiCard
          title="Return Rate"
          value={kpis.returnRate || "0%"}
          up={false}
          color="rose"
        />
        <KpiCard
          title="Cancellations"
          value={kpis.cancellationRate || "0%"}
          up={false}
          color="amber"
        />
      </div>

      <DashboardCharts
        salesTrend={dashboardData?.salesTrend || []}
        categorySales={dashboardData?.categorySales || []}
      />

      {/* Order Table */}
      <div className="bg-white rounded-[32px] border border-slate-200 shadow-sm overflow-hidden mt-8">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h4 className="text-lg font-black text-slate-800">
            Recent Order Items
          </h4>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200">
              <Filter className="size-3 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-transparent border-none text-[10px] font-black uppercase focus:ring-0 p-0 cursor-pointer text-slate-600"
              >
                <option value="All">All Status</option>
                <option value="Delivered">Delivered</option>
                <option value="Shipped">Shipped</option>
                <option value="Pending">Pending</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
                className="p-2 hover:bg-slate-100 disabled:opacity-20 rounded-full border border-slate-200"
              >
                <ChevronLeft className="size-4" />
              </button>
              <span className="text-[10px] font-black text-slate-500 w-20 text-center uppercase">
                Page {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
                className="p-2 hover:bg-slate-100 disabled:opacity-20 rounded-full border border-slate-200"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                {["Item ID", "Product", "Price", "Date", "Status"].map((h) => (
                  <th
                    key={h}
                    className="p-5 text-[10px] font-black uppercase text-slate-400"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {processedItems
                .slice((currentPage - 1) * 8, currentPage * 8)
                .map((item) => (
                  <OrderRow
                    key={item.id}
                    item={item}
                    statusStyle={adminService.getStatusStyle}
                  />
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SellerDashboard;
