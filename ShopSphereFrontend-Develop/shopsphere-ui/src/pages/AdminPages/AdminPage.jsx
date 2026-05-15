import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldCheck, Users, Layers, Store, CreditCard } from 'lucide-react';
import { useAdmin } from '../../hooks/useAdminData';
import StoreManagement from '../../components/StoreManagement';
import CategoryManagement from './CategoryPage/CategoryManagement';
import PaymentManagement from '../../components/admin/PaymentManagement'; // Import here
import ApplicationTab from '../../components/ApplicationTab';
import { getAllPayments } from '../../services/orderApi';
const AdminPage = () => {
  const {
    activeTab, setActiveTab, filteredApplications, appStatusFilter, setAppStatusFilter,
    categories, data, totalPages, globalProducts, currentPage, setCurrentPage, 
    handleStatusUpdate, sellers
  } = useAdmin();

  const [allPayments, setAllPayments] = useState([]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const response = await getAllPayments();
        setAllPayments(response);
      } catch (error) {
        console.error("Error fetching payments:", error);
      }
    };
    fetchPayments();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50/50 p-6 md:p-10 font-sans">
      <div className="container mx-auto max-w-6xl">
        
        {/* --- HEADER --- */}
        <header className="flex items-center gap-5 mb-12">
          <div className="size-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl rotate-3">
            <ShieldCheck className="size-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">ShopSphere</h1>
            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Marketplace Authority</p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-10">
          {/* --- SIDEBAR --- */}
          <aside className="space-y-2">
            {[
              { id: 'applications', label: 'Applications', icon: Users },
              { id: 'sellers', label: 'Manage Stores', icon: Store },
              { id: 'categories', label: 'Categories', icon: Layers },
              { id: 'payments', label: 'Payments', icon: CreditCard },
            ].map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${
                  activeTab === item.id
                    ? 'bg-slate-900 text-white shadow-xl scale-105'
                    : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-4">
                  <item.icon className={`size-5 ${activeTab === item.id ? 'text-indigo-400' : ''}`} />
                  <span className="font-black text-xs uppercase tracking-tight">{item.label}</span>
                </div>
              </button>
            ))}
          </aside>

          {/* --- CONTENT --- */}
          <main className="lg:col-span-3">
            {activeTab === 'applications' && (
              <ApplicationTab 
                filter={appStatusFilter} setFilter={setAppStatusFilter}
                data={data} totalPages={totalPages} 
                currentPage={currentPage} setCurrentPage={setCurrentPage}
                onUpdate={handleStatusUpdate}
              />
            )}

            {activeTab === 'categories' && (
              <CategoryManagement allSellers={sellers?.items || []} globalProducts={globalProducts} />
            )}

            {activeTab === 'sellers' && <StoreManagement />}

            {/* Render the separate Payment Component */}
            {activeTab === 'payments' && (
              <PaymentManagement allPayments={allPayments} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;