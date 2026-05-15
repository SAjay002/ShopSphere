import { Plus, Save, X, Loader2, ChevronDown } from 'lucide-react';
import ErrorMsg from '../ErrorMessage/ErrorMsg';
import PropTypes from 'prop-types';

const CategoryForm = ({
    formData,
    editingId,
    loading,
    categories = [],
    handleChange,
    handleSave,
    resetForm,
    fieldErrors,
    serverError
}) => {
    // 1. Safety check: If hook hasn't initialized formData, show loading state
    if (!formData) {
        return (
            <div className="p-8 bg-white rounded-3xl border border-slate-100 animate-pulse flex flex-col items-center justify-center gap-3">
                <Loader2 className="size-6 text-slate-300 animate-spin" />
                <span className="text-[10px] font-black uppercase text-slate-300">Initializing Form...</span>
            </div>
        );
    }

    const actionIcon = editingId ? <Save className="size-4" /> : <Plus className="size-4" />;
    const actionText = editingId ? "UPDATE CATEGORY" : "ADD CATEGORY";

    return (
        <div className={`bg-white p-8 rounded-4xl border transition-all duration-300 shadow-sm h-fit ${editingId ? 'border-indigo-500 ring-4 ring-indigo-50' : 'border-slate-200'}`}>
            <div className="mb-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 mb-1">
                    {editingId ? "Modify Category" : "New Category"}
                </h3>
            </div>

            <div className="space-y-4">

                {serverError && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-2xl animate-in fade-in zoom-in duration-200">
                        <ErrorMsg msg={serverError} />
                    </div>
                )}

                {/* 2. Category Name Input */}
                <div className="space-y-1.5">
                    <label htmlFor="category-name" className="text-[10px] font-black text-slate-400 uppercase ml-1">Label</label>
                    <input
                        id="category-name"
                        className="w-full bg-slate-50 p-4 rounded-2xl text-sm font-bold outline-none border-2 border-transparent focus:border-indigo-200 transition-all"
                        placeholder="e.g. Smart Watches"
                        value={formData.name || ''}
                        onChange={(e) => handleChange('name', e.target.value)}
                    />
                    <ErrorMsg msg={fieldErrors?.name} />
                </div>
                {/* 3. Parent Category Dropdown */}
                <div className="space-y-1.5">
                    <label htmlFor="parent-category" className="text-[10px] font-black text-slate-400 uppercase ml-1">Parent (Optional)</label>
                    <div className="relative">
                        <select
                            id="parent-category"
                            className="w-full bg-slate-50 p-4 rounded-2xl text-sm font-bold outline-none border-2 border-transparent focus:border-indigo-200 appearance-none cursor-pointer"
                            value={formData.parentCategoryId || ''}
                            onChange={(e) => handleChange('parentCategoryId', e.target.value)}
                        >
                            <option value="">Root Category</option>
                            {/* Filter out the current category so you can't be your own parent */}
                            {categories
                                .filter(c => c.categoryId !== editingId)
                                .map(cat => (
                                    <option key={cat.categoryId} value={cat.categoryId}>
                                        {cat.name}
                                    </option>
                                ))
                            }
                        </select>
                        <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 size-4 text-slate-400 pointer-events-none" />
                    </div>
                    <ErrorMsg msg={fieldErrors?.parentCategoryId} />
                </div>
                <div className="flex gap-3 pt-2">
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={loading}
                        className="flex-1 bg-slate-900 text-white p-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 shadow-xl shadow-slate-100"
                    >
                        {loading ? (
                            <Loader2 className="size-4 animate-spin" />
                        ) : (
                            actionIcon
                        )}
                        {actionText}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            onClick={resetForm}
                            title="Cancel Edit"
                            className="w-14 flex items-center justify-center bg-slate-100 text-slate-500 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-all border border-transparent hover:border-red-100"
                        >
                            <X className="size-5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

CategoryForm.propTypes = {
    formData: PropTypes.shape({
        name: PropTypes.string,
        parentCategoryId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
    editingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    loading: PropTypes.bool,
    categories: PropTypes.arrayOf(
        PropTypes.shape({
            categoryId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
            name: PropTypes.string.isRequired,
        })
    ),
    handleChange: PropTypes.func.isRequired,
    handleSave: PropTypes.func.isRequired,
    resetForm: PropTypes.func.isRequired,
    fieldErrors: PropTypes.object,
    serverError: PropTypes.string,
};

export default CategoryForm;