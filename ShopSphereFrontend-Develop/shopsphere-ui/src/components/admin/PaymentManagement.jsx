import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, IndianRupee, User } from 'lucide-react';

const PaymentManagement = ({ allPayments }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // 1. Handle the "Zero Length" case immediately
  if (!allPayments || allPayments.length === 0) {
    return (
      <div className="bg-white p-12 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center text-center animate-in fade-in duration-700">
        <div className="size-16 bg-slate-50 text-slate-300 rounded-3xl flex items-center justify-center mb-4">
          <IndianRupee className="size-8" />
        </div>
        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">No Transactions Found</h2>
        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">
          Your financial ledger is currently empty.
        </p>
      </div>
    );
  }

  // 2. Original Logic (only runs if length > 0)
  const totalPages = Math.ceil(allPayments.length / itemsPerPage);
  const currentItems = allPayments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700">

      {/* --- HEADER --- */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Transaction Logs</h2>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Financial Oversight</p>
        </div>
        <div className="size-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner">
          <IndianRupee className="size-6" />
        </div>
      </div>

      {/* --- TABLE --- */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-separate border-spacing-y-2">
          <thead>
            <tr className="text-slate-400">
              <th className="px-4 pb-4 text-[10px] font-black uppercase tracking-widest">Customer</th>
              <th className="px-4 pb-4 text-[10px] font-black uppercase tracking-widest">Order Ref</th>
              <th className="px-4 pb-4 text-[10px] font-black uppercase tracking-widest">Amount</th>
              <th className="px-4 pb-4 text-[10px] font-black uppercase tracking-widest">Method</th>
              <th className="px-4 pb-4 text-[10px] font-black uppercase tracking-widest">Status</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.map((payment) => (
              <tr key={payment.paymentRefId} className="group hover:bg-slate-50 transition-colors">
                {/* CUSTOMER COLUMN */}
                <td className="px-4 py-4 bg-slate-50/50 rounded-l-2xl">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500">
                      <User className="size-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-black text-slate-900 leading-none">
                        {payment.customerName}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 mt-1">
                        {payment.customerEmail}
                      </span>
                    </div>
                  </div>
                </td>

                {/* ORDER REF COLUMN */}
                <td className="px-4 py-4 bg-slate-50/50">
                  <span className="font-mono text-xs font-bold text-slate-500 uppercase">
                    #{payment.orderId.toString().substring(0, 8)}
                  </span>
                </td>

                {/* AMOUNT COLUMN */}
                <td className="px-4 py-4 bg-slate-50/50">
                  <span className="text-sm font-black text-slate-900">
                    ₹{payment.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </td>

                {/* METHOD COLUMN */}
                <td className="px-4 py-4 bg-slate-50/50">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">
                    {payment.method}
                  </span>
                </td>

                {/* STATUS COLUMN */}
                <td className="px-4 py-4 bg-slate-50/50 rounded-r-2xl">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter ${payment.status === 'Success'
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-amber-100 text-amber-700'
                    }`}>
                    {payment.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- PAGINATION CONTROLS --- */}
      <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-between">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Page {currentPage} of {totalPages || 1}
        </p>
        <div className="flex gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(prev => prev - 1)}
            className="p-2 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-all active:scale-90"
          >
            <ChevronLeft className="size-5 text-slate-600" />
          </button>
          <button
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(prev => prev + 1)}
            className="p-2 rounded-xl border border-slate-100 disabled:opacity-30 hover:bg-slate-50 transition-all active:scale-90"
          >
            <ChevronRight className="size-5 text-slate-600" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentManagement;