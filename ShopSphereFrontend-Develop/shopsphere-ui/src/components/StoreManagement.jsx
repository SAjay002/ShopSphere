import { useState } from 'react';
import { Star, Filter } from 'lucide-react';
import { useStoreData } from '../hooks/useStoreData';

const StoreManagement = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { stores, totalCount, loading, refresh } = useStoreData(currentPage - 1, itemsPerPage);
  const totalPages = Math.ceil(totalCount / itemsPerPage);

  const getRatingColor = (rating) => {
    const val = Number(rating);
    if (val >= 4) return "text-emerald-500";
    if (val >= 1) return "text-amber-500";
    return "text-slate-400";
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Store Directory</h2>
        </div>

        <button
          onClick={() => { setCurrentPage(1); refresh(); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm group"
        >
          <Filter className="size-4 text-slate-400 group-hover:text-slate-600" />
          <span className="text-xs font-bold text-slate-600 uppercase">Refresh</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* MOBILE SCROLL WRAPPER */}
        <div className="overflow-x-auto no-scrollbar">
          {/* Added min-w-[700px] to ensure table columns don't collapse on mobile */}
          <table className="w-full text-left min-w-[700px]">
            <thead className="bg-slate-50/50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Store Information</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Performance</th>
                <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right px-8">Category</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* 1. Loading State */}
              {loading && (
                <tr>
                  <td colSpan="4" className="p-20 text-center text-slate-400 animate-pulse font-bold uppercase text-xs">
                    Syncing with Server...
                  </td>
                </tr>
              )}

              {/* 2. Data Mapping */}
              {!loading && stores.length > 0 && (
                stores.map((store) => (
                  <tr key={store.storeID} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="size-10 bg-slate-100 rounded-xl flex items-center justify-center font-black text-slate-400">
                           {store.storeName?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-black text-slate-900">{store.storeName}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5 uppercase tracking-tighter">
                            ID: {store.storeID?.slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ring-1 ring-inset ${
                        store.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-600 ring-emerald-100'
                          : 'bg-rose-50 text-rose-600 ring-rose-100'
                      }`}>
                        {store.status}
                      </span>
                    </td>
                    <td className="p-6">
                      <div className={`flex items-center justify-center gap-1 font-black text-sm ${getRatingColor(store.rating)}`}>
                        <Star className="size-3.5 fill-current" />
                        {Number(store.rating || 0).toFixed(1)}
                      </div>
                    </td>
                    <td className="p-6 text-right px-8">
                      <span className="px-3 py-1 bg-slate-100 text-slate-600 text-[10px] font-bold rounded-lg uppercase">
                        {store.categoryFocus || 'General'}
                      </span>
                    </td>
                  </tr>
                ))
              )}

              {/* 3. Empty State */}
              {!loading && stores.length === 0 && (
                <tr>
                  <td colSpan="4" className="py-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
                    No entities found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer - Fixed position outside the scroll area */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-t border-slate-100">
          <div className="text-[11px] text-slate-500 font-bold uppercase">
            Page {currentPage} of {totalPages || 1}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-all shadow-sm"
            >
              Prev
            </button>

            <div className="hidden sm:flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  onClick={() => setCurrentPage(num)}
                  className={`size-8 rounded-xl text-[10px] font-black transition-all ${
                    num === currentPage
                      ? 'bg-slate-900 text-white shadow-md'
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-4 py-2 text-[10px] font-black uppercase bg-slate-900 text-white rounded-xl disabled:opacity-30 shadow-md active:scale-95 transition-all"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoreManagement;