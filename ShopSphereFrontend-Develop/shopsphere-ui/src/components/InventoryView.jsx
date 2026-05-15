import React, { useState } from 'react';
import { 
  Save, MinusCircle, PlusCircle, AlertCircle, 
  RefreshCw, Edit3, XCircle 
} from 'lucide-react';
import { useInventory } from '../hooks/useInventory';
import { useSelector } from 'react-redux';

const InventoryView = ({ products = [], onRefresh }) => {
  const { sellerId } = useSelector((state) => state.auth);
  const [currentPage, setCurrentPage] = useState(0); // 0-indexed
  const pageSize = 4;
  
  const {
    inventory, totalCount, loading, isLoading, editingId, setEditingId,
    localEdit, updateLocalField, syncUpdate, bulkUpdate
  } = useInventory(sellerId, onRefresh, currentPage, pageSize);
  
  const totalPages = Math.ceil(totalCount / pageSize);
  const [form, setForm] = useState({ prodId: '', stock: '', limit: '' });

  const handleBulkUpdate = async () => {
    const result = await bulkUpdate(form.prodId, form.stock, form.limit);
    if (result.success) setForm({ prodId: '', stock: '', limit: '' });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 flex flex-col lg:grid lg:grid-cols-12 gap-8 animate-in fade-in duration-500">
      
      {/* LEFT: Bulk Quantity Update Form */}
      <aside className="lg:col-span-4 order-2 lg:order-1">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-10">
          <h3 className="text-[10px] font-black uppercase tracking-widest mb-6 flex items-center gap-2 text-blue-600">
            <RefreshCw className="size-4" /> Bulk Stock Adjustment
          </h3>
          
          <div className="space-y-4">
            <label className="text-[10px] font-bold text-slate-400 uppercase">Select Stock Item</label>
            <select 
              className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold outline-none border-none ring-1 ring-slate-100 focus:ring-blue-500 transition-all appearance-none"
              value={form.prodId}
              onChange={(e) => {
                const val = e.target.value;
                const selectedInv = inventory.find(i => 
                  (i.productId || i.productID)?.toString().toLowerCase() === val.toLowerCase()
                );
                
                setForm({
                  prodId: val,
                  stock: selectedInv?.availableQuantity || 0,
                  limit: selectedInv?.reorderThreshold || 0
                });
              }}
            >
              <option value="">-- Select Active Inventory --</option>
              {inventory.map(item => {
                const pId = item.productId || item.productID;
                const prodInfo = products.find(p => p.productID?.toString().toLowerCase() === pId?.toString().toLowerCase());
                return (
                  <option key={item.inventoryId} value={pId}>
                    {prodInfo?.name || `Item: ${pId?.substring(0, 8)}...`}
                  </option>
                );
              })}
            </select>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">New Stock</label>
                <input 
                  type="number" 
                  className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold focus:bg-white border border-transparent focus:border-blue-500 outline-none" 
                  value={form.stock} 
                  onChange={e => setForm({...form, stock: Number(e.target.value)})} 
                />
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-bold text-slate-400 uppercase">Threshold</label>
                <input 
                  type="number" 
                  className="w-full bg-slate-50 p-3 rounded-xl text-sm font-bold focus:bg-white border border-transparent focus:border-blue-500 outline-none" 
                  value={form.limit} 
                  onChange={e => setForm({...form, limit: Number(e.target.value)})} 
                />
              </div>
            </div>

            <button 
              disabled={!form.prodId || isLoading}
              onClick={handleBulkUpdate}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-blue-700 disabled:opacity-50 disabled:bg-slate-300 transition-all shadow-lg shadow-blue-100 active:scale-[0.98]"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <RefreshCw className="animate-spin size-3" /> Syncing...
                </span>
              ) : 'Update Inventory'}
            </button>
          </div>
        </div>
      </aside>

      {/* RIGHT: Inventory Table Area */}
      <main className="lg:col-span-8 order-1 lg:order-2 bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden flex flex-col">
        
        {/* HORIZONTAL SCROLL WRAPPER */}
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left table-fixed border-collapse"> {/* table-fixed is key */}
            <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
              <tr>
                {/* Set specific widths for columns */}
                <th className="p-6 w-[40%]">Product Details</th>
                <th className="p-6 text-center w-[20%]">Current Stock</th>
                <th className="p-6 text-center w-[20%]">Threshold</th>
                <th className="p-6 text-right px-8 w-[20%]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventory.length > 0 ? (
                inventory.map((item) => {
                  const prod = products.find(p => p.productID === item.productId || p.productID === item.productID);
                  const isEditing = editingId === item.inventoryId;
                  
                  const currentStock = isEditing && localEdit[item.inventoryId] ? localEdit[item.inventoryId].stock : item.availableQuantity;
                  const currentThreshold = isEditing && localEdit[item.inventoryId] ? localEdit[item.inventoryId].threshold : item.reorderThreshold;
                  
                  const isLow = currentStock <= currentThreshold;

                  return (
                    <tr key={item.inventoryId} className={`transition-colors ${isEditing ? 'bg-blue-50/40' : 'hover:bg-slate-50/50'}`}>
                      <td className="p-6">
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{prod?.name || "Unlinked Product"}</span>
                          {isLow ? (
                            <div className="flex items-center gap-1.5 text-rose-600 mt-1 animate-pulse">
                              <AlertCircle className="size-3" />
                              <span className="text-[9px] font-black uppercase tracking-tighter">Critical Low Stock</span>
                            </div>
                          ) : (
                            <span className="text-[9px] font-black uppercase tracking-tighter text-emerald-500 mt-1">Healthy Level</span>
                          )}
                        </div>
                      </td>

                      <td className="p-6 text-center">
                        <div className="flex items-center justify-center gap-3">
                          {isEditing && (
                            <MinusCircle 
                              className="size-5 cursor-pointer text-slate-300 hover:text-rose-500 transition-colors" 
                              onClick={() => updateLocalField(item.inventoryId, 'stock', Math.max(0, currentStock - 1))} 
                            />
                          )}
                          <span className={`text-sm font-black min-w-[2ch] ${isLow ? 'text-rose-600' : 'text-slate-700'}`}>
                            {currentStock}
                          </span>
                          {isEditing && (
                            <PlusCircle 
                              className="size-5 cursor-pointer text-slate-300 hover:text-emerald-500 transition-colors" 
                              onClick={() => updateLocalField(item.inventoryId, 'stock', currentStock + 1)} 
                            />
                          )}
                        </div>
                      </td>

                      <td className="p-6 text-center">
                        <div className="flex items-center justify-center gap-3">
                          {isEditing && (
                            <MinusCircle 
                              className="size-5 cursor-pointer text-slate-300 hover:text-rose-500 transition-colors" 
                              onClick={() => updateLocalField(item.inventoryId, 'threshold', Math.max(0, currentThreshold - 1))} 
                            />
                          )}
                          <span className={`text-sm font-black min-w-[2ch] ${isLow ? 'text-rose-600' : 'text-slate-700'}`}>
                            {currentThreshold}
                          </span>
                          {isEditing && (
                            <PlusCircle 
                              className="size-5 cursor-pointer text-slate-300 hover:text-emerald-500 transition-colors" 
                              onClick={() => updateLocalField(item.inventoryId, 'threshold', currentThreshold + 1)} 
                            />
                          )}
                        </div>
                      </td>

                      <td className="p-6 text-right px-8">
                        {isEditing ? (
                          <div className="flex justify-end gap-3">
                            <button onClick={() => setEditingId(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                              <XCircle className="size-5" />
                            </button>
                            <button 
                              onClick={() => syncUpdate(item)} 
                              className="bg-emerald-500 text-white p-2 rounded-xl shadow-sm hover:bg-emerald-600 transition-all active:scale-90"
                            >
                              <Save className="size-4" />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => {
                              setEditingId(item.inventoryId);
                              updateLocalField(item.inventoryId, 'stock', item.availableQuantity);
                              updateLocalField(item.inventoryId, 'threshold', item.reorderThreshold);
                            }}
                            className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"
                          >
                            <Edit3 className="size-5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="4" className="p-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">
                    {loading ? "Syncing Inventory..." : "No items found"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION FOOTER */}
        <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-[11px] text-slate-500 font-bold uppercase">
            Page {currentPage + 1} of {totalPages || 1}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="px-4 py-2 text-[10px] font-black uppercase bg-white border border-slate-200 rounded-xl disabled:opacity-30 hover:bg-slate-50 transition-all shadow-sm"
            >
              Prev
            </button>

            <div className="hidden sm:flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setCurrentPage(p - 1)}
                  className={`size-8 rounded-xl text-[10px] font-black transition-all ${
                    (p - 1) === currentPage 
                      ? 'bg-slate-900 text-white shadow-md' 
                      : 'text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              disabled={currentPage >= totalPages - 1 || totalPages === 0}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="px-4 py-2 text-[10px] font-black uppercase bg-slate-900 text-white rounded-xl disabled:opacity-30 shadow-md active:scale-95 transition-all"
            >
              Next
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default InventoryView;