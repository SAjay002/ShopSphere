import { useState, useEffect, useMemo } from 'react';
import { adminService } from '../../services/AdminService';

export const useAdminDashboardData = () => {
  const [dateRange, setDateRange] = useState({ from: "2026-01-01", to: "2026-05-31" });
  const [sellers, setSellers] = useState([]);
  const [rawTrendData, setRawTrendData] = useState([]);
  const [slaReport, setSlaReport] = useState(null);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]); 
  const [viewMode, setViewMode] = useState('daily');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [performance, trend, sla, summaryData, categoryData] = await Promise.all([
        adminService.getSellerPerformance(dateRange.from, dateRange.to),
        adminService.getGmvTrend(dateRange.from, dateRange.to),
        adminService.getSlaReport(dateRange.from, dateRange.to),
        adminService.getDashboardSummary(dateRange.from, dateRange.to),
        adminService.getCategoryPerformance(dateRange.from, dateRange.to)
      ]);
      setSellers(performance);
      setRawTrendData(trend);
      setSlaReport(sla);
      setSummary(summaryData);
      setCategories(categoryData.sort((a, b) => b.gmv - a.gmv));
    } catch (err) {
      setError("Failed to sync dashboard data: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => { loadDashboardData(); }, [dateRange.from, dateRange.to]);

  const handleQuickRangeChange = (e) => {
    const option = e.target.value;
    if (!option) return;
    const today = new Date();
    const formatDate = (d) => d.toISOString().split('T')[0];
    let fromDate = new Date();
    let toDate = new Date();
    switch (option) {
      case "Last 7 Days": fromDate.setDate(today.getDate() - 7); break;
      case "Last 30 Days": fromDate.setDate(today.getDate() - 30); break;
      case "This Month": fromDate = new Date(today.getFullYear(), today.getMonth(), 1); break;
      default: return;
    }
    setDateRange({ from: formatDate(fromDate), to: formatDate(toDate) });
  };

  return {
    dateRange, setDateRange, sellers, setSellers, rawTrendData, slaReport,
    summary, categories, viewMode, setViewMode, isLoading, error, handleQuickRangeChange
  };
};