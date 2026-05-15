import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { adminService } from "../../services/AdminService";
import {
  ArrowLeft,
  Download,
  Search,
  AlertCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";

const SlaDetailsPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [details, setDetails] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const from = searchParams.get("from");
  const to = searchParams.get("to");

  // CRITICAL FIX: Reset scroll position to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!from || !to) return;

      setIsLoading(true);
      try {
        const data = await adminService.getDetailedSlaList(from, to);
        setDetails(data);
      } catch (err) {
        setError("Failed to load details: " + err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [from, to]);

  const filteredDetails = useMemo(() => {
    return details.filter(
      (item) =>
        item.orderId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.sellerName.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [searchTerm, details]);

  const formatDelay = (days) => {
    if (days <= 0) return "0 days";
    const totalHours = Math.floor(days * 24);
    const d = Math.floor(totalHours / 24);
    const h = totalHours % 24;
    return d > 0 ? `${d}d ${h}h` : `${h}h`;
  };

  const downloadCSV = () => {
    if (filteredDetails.length === 0) return;
    const headers = [
      "Order ID",
      "Seller Name",
      "Order Date",
      "Expected Delivery",
      "Actual Delivery",
      "Delay",
      "Status",
    ];
    const csvRows = filteredDetails.map((row) => [
      `"${row.orderId}"`,
      `"${row.sellerName}"`,
      new Date(row.orderDate).toLocaleDateString(),
      new Date(row.expectedDate).toLocaleDateString(),
      row.actualDate ? new Date(row.actualDate).toLocaleDateString() : "N/A",
      `"${row.delayDays.toFixed(2)} Days"`,
      `"${row.status}"`,
    ]);
    const csvContent = [headers, ...csvRows].map((e) => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `SLA_Report_${from}_to_${to}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 md:p-10 bg-slate-50 min-h-screen">
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
        <div className="flex items-center gap-5">
          <button
            onClick={() => navigate(-1)}
            className="p-3 bg-white hover:bg-slate-100 rounded-xl border border-slate-200 shadow-sm transition-all"
          >
            <ArrowLeft className="size-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              SLA Breach Details
            </h1>
            <p className="text-sm font-medium text-slate-500 mt-0.5">
              Report period: <span className="text-slate-700">{from}</span> to{" "}
              <span className="text-slate-700">{to}</span>
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search Order ID or Seller..."
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 transition-all w-full md:w-72 outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <button
            onClick={downloadCSV}
            disabled={filteredDetails.length === 0}
            className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition-all disabled:opacity-40 shadow-lg shadow-blue-600/20"
          >
            <Download className="size-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-100">
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Order ID
                </th>
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Seller Details
                </th>
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Expected
                </th>
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Delivered
                </th>
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Delay Time
                </th>
                <th className="p-5 text-[11px] font-bold uppercase tracking-wider text-slate-400 text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="p-20 text-center">
                    <Loader2 className="size-8 animate-spin mx-auto mb-4 text-blue-500" />
                    <p className="text-sm font-medium text-slate-500">
                      Processing report data...
                    </p>
                  </td>
                </tr>
              ) : filteredDetails.length > 0 ? (
                filteredDetails.map((row) => (
                  <tr
                    key={row.orderId}
                    className="hover:bg-blue-50/30 transition-colors group"
                  >
                    <td className="p-5 font-mono text-xs font-semibold text-slate-500 uppercase tracking-tighter">
                      #{row.orderId.substring(0, 12)}
                    </td>
                    <td className="p-5">
                      <p className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                        {row.sellerName}
                      </p>
                    </td>
                    <td className="p-5 text-sm font-medium text-slate-600">
                      {new Date(row.expectedDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </td>
                    <td className="p-5 text-sm font-medium text-slate-600">
                      {row.actualDate
                        ? new Date(row.actualDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                          })
                        : "—"}
                    </td>
                    <td
                      className={`p-5 text-sm font-bold ${row.delayDays > 0 ? "text-rose-600" : "text-slate-400"}`}
                    >
                      {formatDelay(row.delayDays)}
                    </td>
                    <td className="p-5 text-right">
                      {row.delayDays > 0 ? (
                        <span className="inline-flex items-center gap-1.5 text-rose-700 bg-rose-50 border border-rose-100 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                          <AlertCircle size={12} /> Breached
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wide">
                          <CheckCircle size={12} /> On-Time
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="p-20 text-center text-slate-400 font-medium"
                  >
                    No matching records found for "{searchTerm}"
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SlaDetailsPage;
