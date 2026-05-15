import { useMemo } from 'react';
import { ShieldCheck, ShieldAlert, Clock, Save, RefreshCw, ChevronDown, AlertCircle, Lock } from 'lucide-react';
import { useStoreEditor } from '../hooks/useStoreEditor';
import toast from 'react-hot-toast';

const StoreProfileEditor = ({ storeData, onRefresh, products = [] }) => {
  const {
    formData,
    setFormData,
    categories,
    loading,
    toggleStatus,
    saveProfile
  } = useStoreEditor(storeData, onRefresh);

  const hasProducts = products && products.length > 0;
  const isSuspended = storeData?.complianceStatus === 'Suspended';
  const isLocked = isSuspended || loading;

  const parentCategories = useMemo(() => {
    return categories.filter(cat => {
      const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
      const pId = cat.parentCategoryId;
      return pId === EMPTY_GUID || pId === null || pId === undefined;
    });
  }, [categories]);

  const handleToggle = async () => {
    if (isSuspended) return;
    const res = await toggleStatus();
    if (res?.success) toast.success("Status updated!");
    else if (res?.error) toast.error(res.error);
  };

  const handleSave = async () => {
    if (isSuspended) return;
    const res = await saveProfile();
    if (res?.success) toast.success("Profile saved!");
    else if (res?.error) toast.error(res.error);
  };

  const getStatusUI = (status) => {
    const styles = {
      Approved: { bg: 'bg-emerald-50', text: 'text-emerald-700', icon: <ShieldCheck className="size-4" /> },
      Suspended: { bg: 'bg-rose-50', text: 'text-rose-700', icon: <ShieldAlert className="size-4" /> },
      Pending: { bg: 'bg-amber-50', text: 'text-amber-700', icon: <Clock className="size-4" /> }
    };
    return styles[status] || styles.Pending;
  };

  const statusUI = getStatusUI(storeData?.complianceStatus);

  return (
    <div className="p-6 md:p-8 w-full flex justify-center">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-8 shadow-sm">
        
        {/* Header Section */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h2 className="text-xl font-black text-slate-800">Store Settings</h2>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Manage presence</p>
          </div>
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusUI.bg} ${statusUI.text}`}>
            {statusUI.icon}
            <span className="text-[10px] font-black uppercase tracking-widest">{storeData?.complianceStatus}</span>
          </div>
        </div>
        <div className="space-y-6">
          {/* Visibility Toggle */}
          <div className={`flex items-center justify-between p-4 rounded-2xl transition-colors ${isSuspended ? 'bg-slate-100 opacity-60' : 'bg-slate-50'}`}>
            <div>
              <p className="text-sm font-bold text-slate-700">Store Visibility</p>
              <p className="text-[10px] text-slate-400 uppercase font-black">
                {isSuspended ? 'Locked by administration' : 'Turn your store on or off'}
              </p>
            </div>
            <button 
              onClick={handleToggle}
              disabled={isLocked}
              className={`w-12 h-6 rounded-full transition-all relative ${
                storeData?.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-300'
              } ${isLocked ? 'cursor-not-allowed' : 'cursor-pointer'}`}
            > 
              <div className={`absolute top-1 bg-white size-4 rounded-full transition-all ${storeData?.status === 'Active' ? 'left-7' : 'left-1'}`} />
            </button>
          </div>

          <div className="grid gap-4">
            {/* Store Name Input */}
            <div>
              <label htmlFor="store-name-input" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Store Name</label>
              <input 
                id="store-name-input"
                disabled={isLocked}
                className={`w-full p-3 mt-1 rounded-xl text-sm font-bold border-none outline-none focus:ring-2 transition-all ${
                  isLocked 
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                    : 'bg-slate-50 text-slate-900 focus:ring-blue-100'
                }`}
                value={formData.storeName}
                onChange={(e) => setFormData({...formData, storeName: e.target.value})}
              />
            </div>
            
            {/* Category Select */}
            <div>
              <div className="flex justify-between items-center ml-1 mb-1">
                 <label htmlFor="category-select" className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category Focus</label>
                 {(hasProducts || isSuspended) && (
                   <span className="flex items-center gap-1 text-[9px] font-bold text-rose-500 uppercase bg-rose-50 px-2 py-0.5 rounded-md">
                     <Lock className="size-2.5" /> Locked
                   </span>
                 )}
              </div>
              
              <div className="relative group">
                <select 
                  id="category-select"
                  disabled={hasProducts || isLocked} 
                  className={`w-full p-3 rounded-xl text-sm font-bold border-none outline-none appearance-none transition-all ${
                    (hasProducts || isLocked)
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                      : 'bg-slate-50 text-slate-900 cursor-pointer hover:bg-slate-100'
                  }`}
                  value={formData.categoryFocus}
                  onChange={(e) => setFormData({...formData, categoryFocus: e.target.value})}
                >
                  <option value="" disabled>Select category</option>
                  {parentCategories.map((cat) => (
                    <option key={cat.categoryId || cat.categoryID || cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />

                {hasProducts && !isSuspended && (
                  <div className="absolute -bottom-10 left-0 w-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <div className="bg-slate-900 text-white text-[10px] py-2 px-4 rounded-lg shadow-xl flex items-center gap-2 w-max">
                      <AlertCircle className="size-3 text-amber-400" />
                      Category can only be changed when the store is empty.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Action Button */}
          <button 
            onClick={handleSave}
            disabled={isLocked}
            className={`w-full py-4 rounded-xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all mt-4 ${
              isLocked 
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                : 'bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-200'
            }`}
          >
            {loading ? (
              <RefreshCw className="animate-spin size-4" />
            ) : isSuspended ? (
              <Lock className="size-4" />
            ) : (
              <Save className="size-4" />
            )}
            {isSuspended ? "Account Suspended" : "Update Store Profile"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StoreProfileEditor;