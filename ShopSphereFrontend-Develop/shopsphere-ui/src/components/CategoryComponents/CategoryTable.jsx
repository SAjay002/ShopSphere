import { Edit3, Trash2, Loader2 } from 'lucide-react';
import PropTypes from 'prop-types';

const CategoryTable = ({ title, categories, loading, showActions, onEdit, onRefresh, onDelete }) => {

    return (
        <div className="bg-white rounded-4xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-89">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="font-black text-slate-900 uppercase text-[10px] tracking-widest">{title}</h3>
                <span className="bg-white px-3 py-1 rounded-full border border-slate-200 text-[10px] font-black text-slate-400">
                    {categories.length}
                </span>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
                {loading ? (
                    <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-slate-200" /></div>
                ) : categories.map((cat) => (
                    <div key={cat.categoryId || cat.name } className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl group transition-all">
                        <div className="flex flex-col">
                            {/* Main Category Name */}
                            <span className="text-sm font-black text-slate-700">{cat.name}</span>
                            
                            {/* Display the Parent Name if it exists */}
                            {cat.parentName && (
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
                                    Parent: {cat.parentName}
                                </span>
                            )}

                            {/* Lock Reason */}
                            {cat.lockReason && (
                                <span className="text-[8px] font-black text-amber-500 uppercase mt-0.5">
                                    Locked: {cat.lockReason}
                                </span>
                            )}
                        </div>

                        {showActions && (
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                <button onClick={() => onEdit(cat)} className="p-2 text-slate-400 hover:text-indigo-600 bg-white rounded-lg border border-slate-100 shadow-sm"><Edit3 className="size-4" /></button>
                                <button onClick={() => onDelete(cat.categoryId)} className="p-2 text-slate-400 hover:text-red-500 bg-white rounded-lg border border-slate-100 shadow-sm"><Trash2 className="size-4" /></button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

CategoryTable.propTypes = {
    title: PropTypes.string.isRequired,
    categories: PropTypes.arrayOf(
        PropTypes.shape({
            categoryId: PropTypes.string,
            name: PropTypes.string.isRequired,
            parentCategoryId: PropTypes.string,
            lockReason: PropTypes.string,
        })
    ).isRequired,
    loading: PropTypes.bool,
    showActions: PropTypes.bool,
    onEdit: PropTypes.func,
    onRefresh: PropTypes.func,
};

export default CategoryTable;