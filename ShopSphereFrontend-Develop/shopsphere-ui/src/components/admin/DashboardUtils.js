/**
 * Processes raw trend data into Daily or Weekly formats for the chart
 */
export const processTrendData = (rawTrendData, viewMode) => {
  if (!rawTrendData || rawTrendData.length === 0) return [];

  if (viewMode === "daily") {
    return rawTrendData.map((item) => ({
      displayDate: new Date(item.date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      gmv: item.gmv,
    }));
  }

  const weeklyGroups = rawTrendData.reduce((acc, item) => {
    const date = new Date(item.date);
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    const label = `Wk ${startOfWeek.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}`;
    acc[label] = (acc[label] || 0) + item.gmv;
    return acc;
  }, {});

  return Object.keys(weeklyGroups).map((key) => ({
    displayDate: key,
    gmv: weeklyGroups[key],
  }));
};

/**
 * Formats summary data into the 4 KPI cards
 */
export const formatKpiStats = (summary) => {
  if (!summary) return [];
  const INDUSTRY_AVG_RETURN = 8.5;
  const HEALTHY_CANCEL_RATE = 4.0;

  return [
    {
      title: "Total GMV",
      value: `₹${summary.totalGMV.toLocaleString("en-IN")}`,
      trend: "Live",
      up: true,
      subtitle: "Selected Range",
    },
    {
      title: "Total Orders",
      value: summary.totalOrders.toLocaleString("en-IN"),
      trend: "Live",
      up: true,
      subtitle: "Selected Range",
    },
    {
      title: "Return Rate",
      value: `${summary.returnRate.toFixed(1)}%`,
      trend: summary.returnRate > INDUSTRY_AVG_RETURN ? "Above Avg" : "Healthy",
      up: summary.returnRate <= INDUSTRY_AVG_RETURN,
      subtitle: `Industry: ${INDUSTRY_AVG_RETURN}%`,
    },
    {
      title: "Cancellation",
      value: `${summary.cancellationRate.toFixed(1)}%`,
      trend: summary.cancellationRate > HEALTHY_CANCEL_RATE ? "At Risk" : "Stable",
      up: summary.cancellationRate <= HEALTHY_CANCEL_RATE,
      subtitle: "Order Health",
    },
  ];
};