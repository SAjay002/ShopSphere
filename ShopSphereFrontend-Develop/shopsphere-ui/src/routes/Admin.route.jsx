import AdminDashboard from "../pages/AdminPages/AdminDashboard";
import AdminPage from "../pages/AdminPages/AdminPage";
import SlaDetailsPage from "../pages/AdminPages/SlaDetailsPage";

const adminRoutes = [
  {
    path: "/admindashboard",
    element: <AdminDashboard />,
  },
  { path: "/adminpage", element: <AdminPage /> },
  {
    path: "/admin/reports/sla",
    element: <SlaDetailsPage />,
  },
];

export { adminRoutes };
