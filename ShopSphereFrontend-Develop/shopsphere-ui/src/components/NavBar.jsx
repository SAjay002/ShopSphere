import React, { useState, useEffect, useRef } from "react";
import {
  ShoppingBag,
  Search,
  User,
  ShoppingCart,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ChevronDown
} from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { setLogout, setUserData } from '../features/AuthSlice/authSlice';
import { setSearchQuery } from '../features/ProductSlice/productSlice';
import { logoutApi } from '../services/authApi';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { login, userData } = useSelector((state) => state.auth);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showLoginPopup, setShowLoginPopup] = useState(false);

  const searchQuery = useSelector((state) => state.searchBarQuery.searchQuery);
  const profileRef = useRef(null);

  const isSeller = userData?.role === "Seller";
  const isCustomer = userData?.role === "Customer";
  const isOpsRole = userData?.role === "Logistics" || userData?.role === "MarketOps";

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    if ((e.key === "Enter" || e.type === "click") && searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setIsMenuOpen(false);
    }
  };

  const handleLogout = async () => {
    try {
      const { email } = userData;
      const data = await logoutApi(email);
      if (data.success) {
        dispatch(setLogout());
        dispatch(setUserData(""));
        setIsProfileOpen(false);
        navigate("/");
        toast.success("Logged out successfully");
      }
    } catch (error) {
      dispatch(setLogout());
      navigate("/");
    }
  };

  const getDashboardLink = () => {
    const roles = {
      Customer: "/customerdashboard", Admin: "/admindashboard",
      Seller: "/sellerdashboard", MarketOps: "/marketops", Logistics: "/logisticDashboard"
    };
    return roles[userData?.role] || "/";
  };

   const getHomeLink = () => {
    const roles = {
      Admin: "/adminpage",
      Seller: "/sellerpage"
    };
    return roles[userData?.role] || "/";
  };

  const scrollToAbout = () => {
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => { document.getElementById("footer-section")?.scrollIntoView({ behavior: "smooth" }); }, 300);
    } else {
      document.getElementById("footer-section")?.scrollIntoView({ behavior: "smooth" });
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 w-full bg-gradient-to-r from-blue-500 to-blue-500 text-white font-sans shadow-md h-14 md:h-16 flex items-center">
      <div className="container mx-auto max-w-7xl px-4 flex items-center justify-between gap-4">

        {/* --- LOGO --- */}
        <div className="flex flex-col items-start cursor-pointer min-w-fit" onClick={() => navigate(getHomeLink())}>
          <span className="text-lg md:text-xl font-bold italic tracking-tight leading-none">ShopSphere</span>
          <span className="text-[8px] md:text-[10px] italic font-medium text-yellow-400 flex items-center gap-0.5">
            Explore <span className="font-bold text-white">Plus</span> ✦
          </span>
        </div>

        {/* --- SEARCH BAR (Desktop Only) --- */}
        {!isOpsRole && (
          <div className="hidden md:flex flex-1 max-w-2xl relative">
            <input
              type="text"
              placeholder="Search for products..."
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              onKeyDown={handleSearch}
              className="w-full bg-white text-slate-900 rounded-sm py-2 px-4 pr-10 text-sm focus:outline-none"
            />
            <Search onClick={handleSearch} className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-[#2874f0]" />
          </div>
        )}

        {/* --- ACTIONS --- */}
        <div className="flex items-center gap-4">
          
          {/* Desktop Links (Hidden on small) */}
          <div className="hidden lg:flex items-center gap-6">
            {!isOpsRole && <Link to="/products" className="text-sm font-bold hover:text-yellow-400">Products</Link>}
            <button onClick={scrollToAbout} className="text-sm font-bold hover:text-yellow-400">About</button>
          </div>

          {/* USER PROFILE (Hidden on small screens) */}
          {login && (
            <div className="hidden md:block relative py-2" ref={profileRef} onMouseEnter={() => setIsProfileOpen(true)} onMouseLeave={() => setIsProfileOpen(false)}>
              <div className="flex items-center gap-1.5 cursor-pointer">
                <User className="size-4 text-white" />
                <span className="text-sm font-bold">{userData.name}</span>
                <ChevronDown className={`size-3 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
              </div>
              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full right-0 mt-2 w-48 bg-white text-slate-800 shadow-2xl border py-2 rounded-sm">
                    <button onClick={() => navigate('/profile')} className="w-full text-left px-4 py-2.5 text-sm font-bold hover:bg-slate-50 flex items-center gap-3"><User className="size-4 text-blue-500" /> Profile</button>
                    <button onClick={() => navigate(getDashboardLink())} className="w-full text-left px-4 py-2.5 text-sm font-bold hover:bg-slate-50 flex items-center gap-3"><LayoutDashboard className="size-4 text-blue-500" /> Dashboard</button>
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 flex items-center gap-3"><LogOut className="size-4" /> Logout</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {/* CONSOLE (Hidden on small screens) */}
          {login && isSeller && (
            <Link to="/customerdashboard" className="hidden md:block text-sm font-bold hover:text-yellow-400">
              Console
            </Link>
          )}

          {/* CART (Hidden on small screens) */}
          {(isSeller || isCustomer) && (
            <Link to="/cart" className="hidden md:flex items-center gap-1.5 font-bold hover:text-yellow-400">
              <ShoppingCart className="size-5" />
              <span className="text-sm">Cart</span>
            </Link>
          )}

          {/* LOGIN BUTTON (Only if not logged in - Hidden on small screens) */}
          {!login && (
            <Link to="/login" className="hidden md:block bg-white text-[#2874f0] px-6 py-1.5 rounded-sm text-sm font-bold">
              Login
            </Link>
          )}

          {/* MOBILE TOGGLE (Visible only on small screens) */}
          <button className="lg:hidden p-1" onClick={() => setIsMenuOpen(true)}>
            <Menu className="size-7" />
          </button>
        </div>
      </div>

      {/* --- MOBILE DRAWER (Contains all the removed elements) --- */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMenuOpen(false)} className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm lg:hidden" />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed inset-y-0 left-0 w-[280px] bg-white z-[70] shadow-2xl lg:hidden flex flex-col font-sans">
              
              <div className="bg-[#2874f0] p-4 flex justify-between items-center text-white">
                <div className="flex flex-col leading-none">
                  <span className="text-lg font-bold italic">ShopSphere</span>
                  <span className="text-[10px] italic font-medium text-yellow-400">Explore Plus ✦</span>
                </div>
                <X className="size-6 cursor-pointer" onClick={() => setIsMenuOpen(false)} />
              </div>

              <div className="p-4 space-y-6 flex-1 overflow-y-auto text-slate-900">
                {/* 1. Mobile Profile Area */}
                {login ? (
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="size-10 rounded-full bg-blue-100 flex items-center justify-center"><User className="size-6 text-[#2874f0]" /></div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black uppercase tracking-tight">{userData.name}</span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{userData.role}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      <button onClick={() => { navigate('/profile'); setIsMenuOpen(false); }} className="flex items-center gap-3 p-2 text-xs font-bold hover:text-[#2874f0]"><User className="size-4" /> My Profile</button>
                      <button onClick={() => { navigate(getDashboardLink()); setIsMenuOpen(false); }} className="flex items-center gap-3 p-2 text-xs font-bold hover:text-[#2874f0]"><LayoutDashboard className="size-4" /> Dashboard</button>
                    </div>
                  </div>
                ) : (
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-4 bg-blue-50 text-[#2874f0] rounded-xl font-black uppercase text-xs tracking-widest"><User className="size-5" /> Login / Register</Link>
                )}

                {/* 2. Mobile Cart & Console */}
                <div className="space-y-1">
                  {login && isSeller && (
                    <Link to="/customerdashboard" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
                      <LayoutDashboard className="size-5 text-indigo-500" /> Seller Console
                    </Link>
                  )}
                  {(isSeller || isCustomer) && (
                    <Link to="/cart" onClick={() => setIsMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
                      <ShoppingCart className="size-5 text-emerald-500" /> My Cart
                    </Link>
                  )}
                </div>

                {/* 3. Mobile Links */}
                <div className="pt-4 border-t border-slate-100 space-y-1">
                  {!isOpsRole && (
                    <Link to="/products" onClick={() => setIsMenuOpen(false)} className="flex items-center justify-between p-3 rounded-lg font-bold text-slate-700 hover:bg-slate-50">
                      Products <ChevronDown className="-rotate-90 size-4 opacity-50" />
                    </Link>
                  )}
                  <button onClick={scrollToAbout} className="flex items-center justify-between w-full p-3 rounded-lg font-bold text-slate-700 hover:bg-slate-50 text-left">
                    About Us <ChevronDown className="-rotate-90 size-4 opacity-50" />
                  </button>
                </div>
              </div>

              {login && (
                <div className="p-4 border-t bg-white">
                  <button onClick={handleLogout} className="flex items-center gap-3 w-full p-3 rounded-xl text-red-600 font-black uppercase text-[10px] tracking-widest bg-red-50 hover:bg-red-100 transition-all">
                    <LogOut className="size-4" /> Logout Account
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;