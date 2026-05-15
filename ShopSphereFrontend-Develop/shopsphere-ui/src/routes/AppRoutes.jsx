import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, GuestRoute, HomeRedirect } from './ProtectedRoute';
import Login from "../pages/AuthPages/LoginPage";
import Register from "../pages/AuthPages/SignUpPage";
import Home from "../pages/HomePage";
import Products from "../pages/ProductPages/ProductPage";
import Cart from "../pages/CartPages/CartPage";
import AdminPage from "../pages/AdminPages/AdminPage";
import AdminDashboard from "../pages/AdminPages/AdminDashboard";
import CustomerDashboard from "../pages/CustomerPages/CustomerDashboard";
import SellerPage from "../pages/SellerPages/SellerPage";
import SellerDashboard from "../pages/SellerPages/SellerDashboard";
import LogisticDashboard from "../pages/LogisticsPage/LogisticDashboard";
import MarketIOpsDashboard from "../pages/MarketopsDashboard/MarketOpsDashboard";
import ProfilePage from "../components/ProfilePage";
import ForgotPassword from "../pages/AuthPages/ForgotPasswordPage";
import VerifyUser from "../components/VerifyUser";
import CheckoutPage from "../pages/CartPages/CheckOutPage";
import SlaDetailsPage from "../pages/AdminPages/SlaDetailsPage";
import NotFound from '../components/NotFound';

const AppRoutes = () => {

  return (
    <Routes>
      {/* ==========================================
          1. GUEST ONLY (Auth Pages)
          If user is logged in, these REDIRECT them away.
         ========================================== */}
      {/* <Route path="/" element={<HomeRedirect />} /> */}

      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Register />} />
        <Route path="/forgotpassword" element={<ForgotPassword />} />
      </Route>
      {/* ==========================================
          2. PUBLIC ROUTES
          Anyone can see these at any time.
         ========================================== */}
      <Route path="/" element={<Home />} />
      <Route path="/products" element={<Products />} />

      {/* ==========================================
          3. PROTECTED ROUTES (Role Based)
          Redirects to /login if NOT authenticated.
         ========================================== */}
      <Route element={<ProtectedRoute allowedRoles={["Customer", "Seller", "Logistics", "MarketOps", "Admin"]} />}>
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      {/* Customer & Admin Shared */}
      <Route element={<ProtectedRoute allowedRoles={["Customer", "Seller"]} />}>
        <Route path="/cart" element={<Cart />} />
        <Route path="/customerdashboard" element={<CustomerDashboard />} />
        <Route path="/verifyUser" element={<VerifyUser />} />
        <Route path='/checkout' element={<CheckoutPage />} />
      </Route>

      {/* Seller Only */}
      <Route element={<ProtectedRoute allowedRoles={["Seller"]} />}>
        <Route path="/sellerpage" element={<SellerPage />} />
        <Route path="/sellerdashboard" element={<SellerDashboard />} />
      </Route>

      {/* Logistics Only */}
      <Route element={<ProtectedRoute allowedRoles={["Logistics"]} />}>
        <Route path="/logisticDashboard" element={<LogisticDashboard />} />
      </Route>
      
      {/* MarketOps Only */}
      <Route element={<ProtectedRoute allowedRoles={["MarketOps"]} />}>
        <Route path="/marketops" element={<MarketIOpsDashboard />} />
      </Route>

      {/* Admin Only */}
      <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
        <Route path="/admindashboard" element={<AdminDashboard />} />
        <Route path="/adminpage" element={<AdminPage />} />
        <Route path="/admin/reports/sla-details" element={<SlaDetailsPage />} />
      </Route>

      {/* 4. 404 CATCH-ALL */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
