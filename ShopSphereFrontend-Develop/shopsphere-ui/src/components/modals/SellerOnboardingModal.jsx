import { useState, useMemo } from 'react';
import ReactDOM from 'react-dom';
import { Store, X } from 'lucide-react';
import { useCategories } from '../../hooks/useCategories';
import ErrorMsg from '../ErrorMessage/ErrorMsg';
const SellerOnboardingModal = ({ isOpen, onClose, onApply, isLoading, serverError }) => {
  const { categories, isLoading: isFetchingCats } = useCategories(isOpen);
  const [formData, setFormData] = useState({ storeName: '', category: '' });
  const [clientErrors, setClientErrors] = useState({});
  const parentCategories = useMemo(() => {
  // We only want categories where the parent link is missing (null)
  return categories.filter(cat => {
    const EMPTY_GUID = "00000000-0000-0000-0000-000000000000";
    const pId = cat.parentCategoryId ; 
    console.log(`Category: ${cat.name}, parentId: ${pId}`); // Debug log to check the parent ID
    // This returns true ONLY if pId is null or undefined
    return pId === EMPTY_GUID || pId === null || pId === undefined;
  });
}, [categories]);
  if (!isOpen) return null;
  const validateAndSubmit = () => {
    const newErrors = {};
    if (formData.storeName.trim().length < 3) {
      newErrors.storeName = "Store name must be at least 3 characters.";
    }
    if (!formData.category) {
      newErrors.category = "Please select a category focus.";
    }

    if (Object.keys(newErrors).length > 0) {
      setClientErrors(newErrors);
      return;
    }

    setClientErrors({});
    onApply(formData); // This triggers the API call in useSellerAccount
  };
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden">
        
        <div className="px-6 pt-6 pb-2 flex justify-between items-start">
          <div className="size-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Store size={24} />
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          <h2 className="text-2xl font-black text-slate-900">Merchant Onboarding</h2>
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 uppercase">Store Name</label>
            <input 
              className="w-full px-4 py-3 border border-slate-200 rounded-lg outline-none focus:border-blue-500"
              placeholder="e.g. My Awesome Shop"
              value={formData.storeName}
              onChange={(e) => setFormData({...formData, storeName: e.target.value})}
            />
            <ErrorMsg msg={clientErrors.storeName} />
          </div>

          <div className="space-y-1 text-slate-900">
            <label className="text-xs font-bold text-slate-500 uppercase">Category</label>
            <select 
              className="w-full bg-slate-50 p-4 rounded-xl text-sm font-bold border-2 border-transparent focus:border-indigo-100 outline-none transition-all"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              disabled={isFetchingCats}
            >
              <option value="">
                {isFetchingCats ? "Loading categories..." : "Select a specialized segment"}
              </option>
              {parentCategories.map((cat) => (
                <option 
                  key={cat.categoryID || cat.categoryId || cat.id} 
                  value={cat.name}
                >
                  {cat.name}
                </option>
              ))}
              
            </select>
            <ErrorMsg msg={clientErrors.category} />
          </div>
          
        </div>
        <div className="pt-2">
             <ErrorMsg msg={serverError} />
          </div>
        <div className="px-6 py-6 bg-slate-50 border-t border-slate-100">
          <button 
            onClick={validateAndSubmit}
            disabled={isLoading || !formData.storeName || !formData.category}
            className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 disabled:opacity-50 transition-all"
          >
            {isLoading ? 'Processing...' : 'Submit Application'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SellerOnboardingModal;