import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  User,
  Mail,
  MapPin,
  Save,
  LogOut,
  ShieldCheck,
  ChevronRight,
  UserCircle
} from 'lucide-react';
import {
  setLogout,
  setUserData
} from '../features/AuthSlice/authSlice';
import { logoutApi, updateAddresApi } from '../services/authApi';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const ProfilePage = () => {
  const { userData } = useSelector((state) => state.auth);
  const address = userData?.address || ""; // Accessing address from userData
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Role Check
  const isCustomer = userData?.role === "Customer";
  const isSeller = userData?.role === "Seller";
  const canAddToAddress = ["Seller", "Customer"].includes(userData?.role);
  // Tab State
  const [activeTab, setActiveTab] = useState('personal');

  // Local Form States
  const [addressInput, setAddressInput] = useState(address || "");
  const [isUpdating, setIsUpdating] = useState(false);

  // Sync local state if Redux address updates (e.g. from whoami or successful save)
  useEffect(() => {
    setAddressInput(address);
  }, [address]);

  // --- Logout Logic ---
  const handleLogout = async () => {
    const loadId = toast.loading("Logging out...");
    try {
      await logoutApi(userData.email);
      dispatch(setLogout());
      navigate('/');
      toast.success("Logged out successfully", { id: loadId });
    } catch (error) {
      dispatch(setLogout());
      navigate('/');
      toast.dismiss(loadId);
    }
  };

  // --- Update Address Logic ---
  const handleSaveAddress = async () => {
    if (!addressInput.trim()) {
      return toast.error("Address field cannot be empty");
    }

    setIsUpdating(true);
    const loadId = toast.loading("Saving address to server...");

    try {
      // Body format: { userId: "guid", address: "string" }
      const response = await updateAddresApi({
        userId: userData.userId,
        address: addressInput
      });

      if (response.success) {
        // Update Redux immediately using the spread operator logic in your reducer
        dispatch(setUserData({ ...userData, address: addressInput }));
        toast.success("Shipping address updated!", { id: loadId });
      }
    } catch (error) {
      const msg = error.response?.data?.message || "Failed to update address";
      toast.error(msg, { id: loadId });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 font-sans">
      <div className="max-w-5xl mx-auto">

        {/* Top Profile Banner */}
        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 mb-8 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16"></div>

          <div className="relative">
            <div className="size-28 bg-slate-900 rounded-3xl flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-slate-300">
              {userData.name?.charAt(0).toUpperCase()}
            </div>
            {
              userData.isVerified === "True" &&
              (<div className="absolute -bottom-2 -right-2 size-8 bg-blue-600 rounded-xl border-4 border-white flex items-center justify-center text-white">
                <ShieldCheck className="size-4" />
              </div>)
            }
          </div>

          <div className="text-center md:text-left flex-1">
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">
              {userData.name}
            </h1>
            <p className="text-slate-400 font-bold flex items-center justify-center md:justify-start gap-2 mt-1">
              <Mail className="size-4" /> {userData.email}
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mt-4">
              <span className="px-4 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black rounded-full uppercase tracking-widest border border-blue-100">
                {userData.role} Status
              </span>
              <span className="px-4 py-1.5 bg-slate-50 text-slate-500 text-[10px] font-black rounded-full uppercase tracking-widest border border-slate-100">
                UID: {userData.userId?.slice(0, 8)}
              </span>
              {
                userData.isVerified === "True" ?
                  (<span className="px-4 py-1.5 bg-green-300 text-black-500 text-[10px] font-black rounded-full uppercase tracking-widest border border-slate-100">
                    Verified
                  </span>) :
                  (<button onClick={() => navigate('/verifyUser', { state: { email: userData.email } })} className="px-4 py-1.5 bg-slate-50 text-slate-500 text-[10px] font-black rounded-full uppercase tracking-widest border border-slate-100">
                    Not Verified
                  </button>)
              }
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="group flex items-center gap-3 px-8 py-4 bg-red-50 text-red-600 rounded-2xl font-black text-sm hover:bg-red-100 transition-all border border-red-100/50"
          >
            <LogOut className="size-5 group-hover:-translate-x-1 transition-transform" />
            Sign Out
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Sidebar Menu */}
          <div className="lg:col-span-4 space-y-3">
            <div className="bg-white border border-slate-200 rounded-[2rem] p-4 shadow-sm">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-4">Account Settings</p>

              <button
                onClick={() => setActiveTab('personal')}
                className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold text-sm transition-all group ${activeTab === 'personal'
                  ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  }`}
              >
                <div className="flex items-center gap-4">
                  <UserCircle className={`size-5 ${activeTab === 'personal' ? 'text-blue-400' : 'text-slate-400'}`} />
                  Personal Information
                </div>
                <ChevronRight className={`size-4 opacity-50 ${activeTab === 'personal' ? 'block' : 'hidden md:block'}`} />
              </button>

              {/* ONLY CUSTOMER CAN SEE THE ADDRESS TAB */}
              {isCustomer && (
                <button
                  onClick={() => setActiveTab('address')}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold text-sm transition-all mt-2 group ${activeTab === 'address'
                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <MapPin className={`size-5 ${activeTab === 'address' ? 'text-blue-400' : 'text-slate-400'}`} />
                    Shipping Address
                  </div>
                  <ChevronRight className={`size-4 opacity-50 ${activeTab === 'address' ? 'block' : 'hidden md:block'}`} />
                </button>
              )}

              {isSeller && (
                <button
                  onClick={() => setActiveTab('address')}
                  className={`w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold text-sm transition-all mt-2 group ${activeTab === 'address'
                    ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                >
                  <div className="flex items-center gap-4">
                    <MapPin className={`size-5 ${activeTab === 'address' ? 'text-blue-400' : 'text-slate-400'}`} />
                    Shipping Address
                  </div>
                  <ChevronRight className={`size-4 opacity-50 ${activeTab === 'address' ? 'block' : 'hidden md:block'}`} />
                </button>
              )}

            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-8">
            <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm min-h-[500px]">

              {/* TAB 1: PERSONAL INFO */}
              {activeTab === 'personal' && (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div className="border-b border-slate-100 pb-6">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Identity Details</h3>
                    <p className="text-slate-500 font-medium">Your account details are synchronized with ShopSphere.</p>
                  </div>

                  <div className="grid grid-cols-1 gap-8">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account Display Name</label>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-black flex items-center gap-4">
                        <User className="size-5 text-slate-400" />
                        {userData.name}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registered Email</label>
                      <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-400 font-bold flex items-center gap-4 italic">
                        <Mail className="size-5 text-slate-300" />
                        {userData.email}
                      </div>
                    </div>

                    {/* ONLY SHOW ADDRESS SUMMARY IF USER IS CUSTOMER */}
                    {isCustomer && (
                      <div className="space-y-3 pt-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Saved Address Summary</label>
                        <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[2rem]">
                          <p className="text-sm font-bold text-slate-600 leading-relaxed italic">
                            {address ? `"${address}"` : "No shipping address has been configured yet."}
                          </p>
                        </div>
                      </div>
                    )}
                    {isSeller && (
                      <div className="space-y-3 pt-4">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Saved Address Summary</label>
                        <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-[2rem]">
                          <p className="text-sm font-bold text-slate-600 leading-relaxed italic">
                            {address ? `"${address}"` : "No shipping address has been configured yet."}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: ADDRESS EDITOR (Customer Only) */}
              {activeTab === 'address' && canAddToAddress && (
                <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="border-b border-slate-100 pb-6">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Delivery Location</h3>
                    <p className="text-slate-500 font-medium">Please provide your full shipping details below.</p>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Shipping Address (Single Line)</label>
                    <div className="relative">
                      <MapPin className="absolute left-5 top-5 size-5 text-slate-400" />
                      <textarea
                        rows="5"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        placeholder="e.g. 123 Tech Avenue, Silicon Valley, Chennai - 600001, India"
                        className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] py-5 px-14 text-slate-900 font-bold focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 outline-none transition-all resize-none leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="pt-6">
                    <button
                      onClick={handleSaveAddress}
                      disabled={isUpdating}
                      className="group bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-800 shadow-2xl transition-all flex items-center gap-3 disabled:opacity-50"
                    >
                      <Save className="size-5 text-blue-400" />
                      {isUpdating ? 'Saving...' : 'Save & Update Profile'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;