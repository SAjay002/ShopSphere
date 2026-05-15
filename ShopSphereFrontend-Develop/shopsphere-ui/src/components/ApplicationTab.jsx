
import React from 'react';
import { Mail, CheckCircle2, XCircle } from 'lucide-react';
const ApplicationTab = ({ filter, setFilter, data, onUpdate, currentPage, setCurrentPage, totalPages}) => (
  <div className="space-y-4 sm:space-y-6 animate-in fade-in">
    {/* Filter Buttons - Responsive */}
    <div className="flex flex-wrap gap-1 sm:gap-2 p-1 sm:p-1.5 bg-white border border-slate-200 rounded-2xl w-full sm:w-fit shadow-sm">
      {['All', 'Pending', 'Approved', 'Suspended'].map((status) => (
        <button
          key={status}
          onClick={() => setFilter(status)}
          className={`px-3 sm:px-6 py-2 rounded-xl text-[9px] sm:text-[10px] font-black uppercase transition-all flex-1 sm:flex-none ${
            filter === status ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'
          }`}
        >
          {status}
        </button>
      ))}
    </div>
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Desktop Table View */}
      <div className="hidden sm:block">
        <table className="w-full text-left">
          <tbody className="divide-y divide-slate-100">
            {data.map(app => (
              <tr key={app.sellerId} className="hover:bg-slate-50/50">
                <td className="p-6">
                  <p className="font-black text-slate-900">{app.sellerName}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Mail className="size-3 text-slate-400" />
                    <p className="text-[11px] text-indigo-600 font-bold">{app.email}</p>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase">Store: {app.storeName}</p>
                </td>
                <td className="p-6">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ring-1 ring-inset ${
                    app.complianceStatus === "Approved" ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                  }`}>
                    {app.complianceStatus || 'Pending'}
                  </span>
                </td>
                <td className="p-6 text-right space-x-2">
                  {/* APPROVE BUTTON (Tick) */}
                  <button 
                      onClick={() => onUpdate(app.sellerId, 1)} 
                      disabled={app.complianceStatus === "Approved"}
                      className={`p-2 rounded-xl transition-all ${
                      app.complianceStatus === "Approved" 
                          ? 'bg-slate-100 text-slate-300 cursor-not-allowed opacity-50' // Disabled Style
                          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white shadow-sm' // Active Style
                      }`}
                      title={app.complianceStatus === "Approved" ? "Already Approved" : "Approve Seller"}
                  >
                      <CheckCircle2 className="size-5" />
                  </button>
                  {/* SUSPEND BUTTON (Cross) */}
                  <button 
                      onClick={() => onUpdate(app.sellerId, 2)} 
                      disabled={app.complianceStatus === "Suspended"}
                      className={`p-2 rounded-xl transition-all ${
                      app.complianceStatus === "Suspended" 
                          ? 'bg-slate-100 text-slate-300 cursor-not-allowed opacity-50' // Disabled Style
                          : 'bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white shadow-sm' // Active Style
                      }`}
                      title={app.complianceStatus === "Suspended" ? "Already Suspended" : "Suspend Seller"}
                  >
                      <XCircle className="size-5" />
                  </button>
                  </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Mobile Card View */}
      <div className="sm:hidden divide-y divide-slate-100">
        {data.map(app => (
          <div key={app.sellerId} className="p-4 hover:bg-slate-50/50 transition-colors">
            <div className="flex flex-col space-y-3">
              {/* Seller Info */}
              <div className="flex-1">
                <p className="font-black text-slate-900 text-sm">{app.sellerName}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Mail className="size-3 text-slate-400 flex-shrink-0" />
                  <p className="text-[11px] text-indigo-600 font-bold truncate">{app.email}</p>
                </div>
                <p className="text-[10px] text-slate-400 mt-1 uppercase">Store: {app.storeName}</p>
              </div>
              {/* Status Badge */}
              <div className="flex items-center justify-between">
                <span className={`text-[9px] px-2 py-1 rounded-full font-black uppercase ring-1 ring-inset w-fit ${
                  app.complianceStatus === "Approved" ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
                }`}>
                  {app.complianceStatus || 'Pending'}
                </span>
                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button 
                      onClick={() => onUpdate(app.sellerId, 1)} 
                      disabled={app.complianceStatus === "Approved"}
                      className={`p-2 rounded-lg transition-all ${
                      app.complianceStatus === "Approved" 
                          ? 'bg-slate-100 text-slate-300 cursor-not-allowed opacity-50' // Disabled Style
                          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white shadow-sm active:scale-95' // Active Style
                      }`}
                      title={app.complianceStatus === "Approved" ? "Already Approved" : "Approve Seller"}
                  >
                      <CheckCircle2 className="size-4" />
                  </button>
                  <button 
                      onClick={() => onUpdate(app.sellerId, 2)} 
                      disabled={app.complianceStatus === "Suspended"}
                      className={`p-2 rounded-lg transition-all ${
                      app.complianceStatus === "Suspended" 
                          ? 'bg-slate-100 text-slate-300 cursor-not-allowed opacity-50' // Disabled Style
                          : 'bg-rose-50 text-rose-500 hover:bg-rose-500 hover:text-white shadow-sm active:scale-95' // Active Style
                      }`}
                      title={app.complianceStatus === "Suspended" ? "Already Suspended" : "Suspend Seller"}
                  >
                      <XCircle className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 bg-slate-50/50 border-t border-slate-100">
      {/* Page Counter */}
      <div className="text-[11px] text-slate-500 font-bold uppercase text-center sm:text-left">
        Page {currentPage} of {totalPages || 1}
      </div>
      <div className="flex items-center justify-center gap-2">
        {/* Previous Button */}
        <button
          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          className="px-3 sm:px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-all shadow-sm"
        >
          Prev
        </button>
        {/* Numbered Page Buttons (Generated Inline) */}
        <div className="hidden md:flex gap-1">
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
        {/* Next Button */}
        <button
          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
          disabled={currentPage === totalPages || totalPages === 0}
          className="px-3 sm:px-4 py-2 text-[10px] font-black uppercase bg-slate-900 text-white rounded-xl disabled:opacity-30 shadow-md active:scale-95 transition-all"
        >
          Next
        </button>
      </div>
    </div>
    </div>
  </div>
);
export default ApplicationTab;
