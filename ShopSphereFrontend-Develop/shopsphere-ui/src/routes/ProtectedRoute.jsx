import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom'; // Import Outlet
import HomePage from '../pages/HomePage';
export const ProtectedRoute = ({ allowedRoles }) => {
  const { login, userData, loading } = useSelector((state) => state.auth);

  
  if (loading) return null; 

  
  if (!login) {
    return <Navigate to="/login" replace />;
  }

  
  if (allowedRoles && !allowedRoles.includes(userData?.role)) {
    return <Navigate to="/" replace />;
  }

  
  return <Outlet />; 
};
export const GuestRoute = () => {
  const { login, userData, loading } = useSelector((state) => state.auth);

  if (loading) return null;

  if (login) {
    // Redirect based on role so they don't see the login form
    const redirectPath = userData?.role === "Admin" ? "/adminpage" : "/products";
    return <Navigate to={redirectPath} replace />;
  }

  return <Outlet />;
};
export const HomeRedirect = () => {
  const { login, userData } = useSelector((state) => state.auth);

  if (!login) return <HomePage />; // Not logged in? Show public Home.

  // Redirect based on role
  switch (userData?.role) {
    case "Admin":
      return <Navigate to="/adminpage" replace />;
    case "Seller":
      return <Navigate to="/sellerpage" replace />;
    default:
      return <HomePage />; // Customers see the standard Home
  }
};
// export default ProtectedRoute;