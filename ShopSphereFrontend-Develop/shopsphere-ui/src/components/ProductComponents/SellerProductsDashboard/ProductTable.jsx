import { Edit3, Trash2 } from 'lucide-react';
import PropTypes from 'prop-types';

const ProductTable = ({ products, onEdit, onDelete }) => {
    return (
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-3xl shadow-sm h-fit overflow-hidden">
            <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                <table className="w-full text-left border-separate border-spacing-0">
                    <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400 sticky top-0 z-10 border-b border-slate-100 shadow-sm">
                        <tr>
                            <th className="p-6 bg-slate-50 rounded-tl-3xl">Product Information</th>
                            <th className="p-6 bg-slate-50">SKU</th>
                            <th className="p-6 bg-slate-50">Specifications</th>
                            <th className="p-6 bg-slate-50">Status</th>
                            <th className="p-6 text-right bg-slate-50 rounded-tr-3xl">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {products.map((p) => {
                            const isActive = p.status === 'Active'
                            return (
                                <tr key={p.productID} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            <div className="size-12 rounded-2xl bg-slate-100 flex-shrink-0 overflow-hidden">
                                                {p.imageUrl ? (
                                                    <img src={p.imageUrl} className="w-full h-full object-cover" alt={p.name} />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-slate-300 text-[10px]">N/A</div>
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-black text-slate-900 leading-tight">{p.name}</p>
                                                <p className="text-[11px] font-bold text-blue-600">₹{p.price}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6 font-bold text-slate-400 text-xs">{p.sku || '---'}</td>

                                    <td className="p-6">
                                        <div className="flex flex-wrap gap-1 max-w-[200px]">
                                            {p.productAttributes && p.productAttributes.length > 0 ? (
                                                p.productAttributes.map((attr, idx) => (
                                                    <div
                                                        key={attr.attributeId || idx}
                                                        className="px-2 py-0.5 bg-blue-50 border border-blue-100 rounded-md flex items-center gap-1"
                                                        title={`${attr.name}: ${attr.value}`}
                                                    >
                                                        <span className="text-[8px] font-black text-blue-400 uppercase">{attr.name}:</span>
                                                        <span className="text-[9px] font-bold text-slate-700 uppercase">{attr.value}</span>
                                                    </div>
                                                ))
                                            ) : (
                                                <span className="text-[9px] font-bold text-slate-300 italic">No Specs</span>
                                            )}
                                        </div>
                                    </td>

                                    {/* Status Badge */}
                                    <td className="p-6">
                                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border ${isActive
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            : 'bg-rose-50 text-rose-600 border-rose-100'
                                            }`}>
                                            <span className={`size-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                                            {p.status}
                                        </div>
                                    </td>
                                    <td className="p-6 text-right space-x-1">
                                        <button
                                            onClick={() => onEdit(p)}
                                            className="p-2 text-slate-400 hover:text-blue-600 transition"
                                        >
                                            <Edit3 className="size-4" />
                                        </button>
                                        <button
                                            onClick={() => onDelete(p.productID)}
                                            className="p-2 text-slate-300 hover:text-red-500 transition"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Optional: Simple footer showing count if the list is long */}
            <div className="p-4 border-t border-slate-100 bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase text-center">
                Showing {products.length} Products
            </div>
        </div>
    );
}

ProductTable.propTypes = {
    products: PropTypes.array.isRequired,
    onEdit: PropTypes.func.isRequired,
    onDelete: PropTypes.func.isRequired
}

export default ProductTable;