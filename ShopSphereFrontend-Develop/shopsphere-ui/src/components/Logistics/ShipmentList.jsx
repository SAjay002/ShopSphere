import React, { useState } from 'react';
import { ChevronRight, Truck, CheckCircle2, RotateCcw, Package, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { createShipmentApi, updateShipmentStatusApi } from '../../services/shipmentApi';

const ShipmentList = ({ orders, onUpdate }) => {
  const [selected, setSelected] = useState(null);

  const handleAction = async (orderId, newStatus) => {
    const tid = toast.loading(`Updating to ${newStatus}...`);
    try {
      if (newStatus === 'Shipped') {
        await createShipmentApi(orderId);
      } else {
        await updateShipmentStatusApi(orderId, newStatus);
      }
      onUpdate(orderId, newStatus);
      toast.success(`Success: ${newStatus}`, { id: tid });
      setSelected(null); // Clear selection after action
    } catch (err) {
      toast.error(err.toString(), { id: tid });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Table Section */}
      <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden h-fit">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400">Order Ref</th>
              <th className="p-5 text-[10px] font-black uppercase text-slate-400">Current Status</th>
              <th className="p-5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {orders.length > 0 ? orders.map(item => (
              <tr key={item.orderId} className={`hover:bg-slate-50/50 transition-all ${selected?.orderId === item.orderId ? 'bg-slate-50' : ''}`}>
                <td className="p-5">
                  <p className="text-sm font-black text-slate-900 uppercase">ORD-{item.orderId.toString().slice(-6)}</p>
                  <p className="text-[9px] text-slate-400 font-mono italic">{item.orderId}</p>
                </td>
                <td className="p-5">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase border ${
                    item.status === 'Delivered' ? 'bg-green-50 text-green-600 border-green-100' :
                    item.status === 'Shipped' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                    'bg-blue-50 text-blue-600 border-blue-100'
                  }`}>
                    {item.status}
                  </span>
                </td>
                <td className="p-5 text-right">
                  <button onClick={() => setSelected(item)} className="p-2.5 hover:bg-slate-900 hover:text-white rounded-xl transition-all shadow-sm">
                    <ChevronRight className="size-5" />
                  </button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="3" className="p-20 text-center text-slate-300 font-black uppercase text-xs tracking-widest italic">No orders found matching this filter</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Control Console Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm h-fit sticky top-8">
        <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-6 italic">Control Unit</h3>
        {selected ? (
          <div className="space-y-6">
            <div className="bg-slate-900 p-6 rounded-2xl text-white relative overflow-hidden">
              <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Queue Target</p>
              <p className="text-xl font-black uppercase tracking-tight italic">#{selected.orderId.toString().slice(-6)}</p>
              <Truck className="absolute -right-4 -bottom-4 size-20 text-white/5 -rotate-12" />
            </div>

            <div className="space-y-3">
              {/* Logic to show correct buttons based on current status */}
              {selected.status === 'Confirmed' && (
                <button onClick={() => handleAction(selected.orderId, 'Shipped')} className="w-full flex justify-between items-center p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all font-black uppercase text-[10px] shadow-lg shadow-blue-100">
                  Dispatch Shipment <Truck className="size-4" />
                </button>
              )}

              {selected.status === 'Shipped' && (
                <>
                  <button onClick={() => handleAction(selected.orderId, 'Delivered')} className="w-full flex justify-between items-center p-5 bg-green-600 hover:bg-green-700 text-white rounded-2xl transition-all font-black uppercase text-[10px] shadow-lg shadow-green-100">
                    Confirm Delivery <CheckCircle2 className="size-4" />
                  </button>
                  
                </>
              )}

              {selected.status === 'Delivered' && (
                <div className="text-center p-10 border-2 border-dashed border-green-100 rounded-3xl bg-green-50/20">
                  <CheckCircle2 className="size-10 text-green-200 mx-auto mb-3" />
                  <p className="text-[10px] font-black text-green-700 uppercase">Process Completed</p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-3xl">
            <Package className="size-10 text-slate-100 mx-auto mb-4" />
            <p className="text-[9px] font-black text-slate-300 uppercase px-8">Select an order from the master list to modify status</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ShipmentList;