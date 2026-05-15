import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar } from "lucide-react";

// Hooks & Utils
import { useAdminDashboardData } from "../../hooks/Admin/useAdminDashboardData";
import {
  processTrendData,
  formatKpiStats,
} from "../../components/admin/DashboardUtils";

// Split Components
import { DashboardStats } from "../../components/admin/DashboardStats";
import { RevenueChart } from "../../components/admin/RevenueChart";
import { CategoryShare } from "../../components/admin/CategoryShare";
import { SellerTable } from "../../components/admin/SellerTable";
import { SlaSection } from "../../components/admin/SlaSection";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const {
    dateRange,
    setDateRange,
    sellers,
    rawTrendData,
    slaReport,
    summary,
    categories,
    viewMode,
    setViewMode,
    isLoading,
    handleQuickRangeChange,
  } = useAdminDashboardData();

  const [categoryPage, setCategoryPage] = useState(0);
  const [sellerSearch, setSellerSearch] = useState("");
  const [gmvSortOrder, setGmvSortOrder] = useState("desc");

  useEffect(() => {
    setCategoryPage(0);
  }, [categories]);

  // Using Utilities for data formatting
  const trendData = useMemo(
    () => processTrendData(rawTrendData, viewMode),
    [rawTrendData, viewMode],
  );
  const kpiStats = useMemo(() => formatKpiStats(summary), [summary]);

  const filteredSellers = useMemo(() => {
    if (!sellers) return [];
    return sellers
      .filter(
        (s) =>
          s.sellerName?.toLowerCase().includes(sellerSearch.toLowerCase()) ||
          s.id?.toString().includes(sellerSearch),
      )
      .sort((a, b) =>
        gmvSortOrder === "desc" ? b.gmv - a.gmv : a.gmv - b.gmv,
      );
  }, [sellers, sellerSearch, gmvSortOrder]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 md:p-10 font-sans text-slate-900">
      {/* Header with Date Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-slate-500 text-sm mt-1 font-medium">
            Real-time Performance
          </p>
        </div>
        <div className="flex items-center gap-3 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 px-4 border-r border-slate-100">
            <Calendar className="size-4 text-slate-400" />
            <input
              type="date"
              value={dateRange.from}
              onChange={(e) =>
                setDateRange({ ...dateRange, from: e.target.value })
              }
              className="text-xs font-semibold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer"
            />
            <span className="text-slate-300 mx-1">-</span>
            <input
              type="date"
              value={dateRange.to}
              onChange={(e) =>
                setDateRange({ ...dateRange, to: e.target.value })
              }
              className="text-xs font-semibold text-slate-600 bg-transparent border-none focus:ring-0 cursor-pointer"
            />
          </div>
          <select
            onChange={handleQuickRangeChange}
            className="text-xs font-bold text-slate-500 bg-transparent border-none focus:ring-0 cursor-pointer"
          >
            <option value="">Quick Select</option>
            <option value="Last 7 Days">Last 7 Days</option>
            <option value="Last 30 Days">Last 30 Days</option>
            <option value="This Month">This Month</option>
          </select>
        </div>
      </div>

      <DashboardStats
        kpiStats={kpiStats}
        isLoading={isLoading}
        summary={summary}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        <RevenueChart
          isLoading={isLoading}
          processedTrendData={trendData}
          viewMode={viewMode}
          setViewMode={setViewMode}
        />
        <CategoryShare
          categories={categories}
          categoryPage={categoryPage}
          setCategoryPage={setCategoryPage}
          itemsPerPage={4}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <SellerTable
          sellerSearch={sellerSearch}
          setSellerSearch={setSellerSearch}
          gmvSortOrder={gmvSortOrder}
          setGmvSortOrder={setGmvSortOrder}
          filteredSellers={filteredSellers}
        />
        <SlaSection
          slaReport={slaReport}
          navigate={navigate}
          dateRange={dateRange}
        />
      </div>
    </div>
  );
};

export default AdminDashboard;
