import { Trash2, Edit3 } from 'lucide-react';
import PropTypes from 'prop-types';

const ProductAttributeTable = ({ products, onRefresh, onEditInitiate, onDeleteAttribute }) => {

    ProductAttributeTable.propTypes = {
        products: PropTypes.array.isRequired,
        onRefresh: PropTypes.func.isRequired,
        onEditInitiate: PropTypes.func.isRequired,
        onDeleteAttribute: PropTypes.func.isRequired
    }

    return (
        <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-y-auto no-scrollbar flex flex-col h-[300px]">
            <table className="w-full text-left">
                <thead className="sticky top-0 z-10 bg-slate-50 text-[10px] font-black uppercase text-slate-400 border-b border-slate-100 shadow-sm">
                    <tr>
                        <th className="p-6">Product</th>
                        <th className="p-6">Current Specifications</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {products.map((p) => (
                        <tr key={p.productID} className="hover:bg-slate-50/50 transition-colors">
                            <td className="p-6">
                                <p className="font-black text-slate-900 text-sm">{p.name}</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase">{p.sku}</p>
                            </td>
                            <td className="p-6">
                                <div className="flex flex-wrap gap-2">
                                    {p.productAttributes?.length > 0 ? (
                                        p.productAttributes.map((attr) => (
                                            // Inside the map where you show attribute pills
                                            <div key={attr.attributeId} className="flex items-center gap-2 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-xl group">
                                                <div className="flex flex-col">
                                                    <span className="text-[8px] font-black text-blue-400 uppercase">{attr.name}</span>
                                                    <span className="text-xs font-bold text-slate-700">{attr.value}</span>
                                                </div>

                                                <div className="flex gap-1">
                                                    {/* EDIT BUTTON */}
                                                    <button
                                                        onClick={() => onEditInitiate(p.productID, attr)}
                                                        className="p-1 text-slate-300 hover:text-blue-500 transition-colors"
                                                    >
                                                        <Edit3 className="size-3" />
                                                    </button>

                                                    {/* DELETE BUTTON */}
                                                    <button
                                                        onClick={() => onDeleteAttribute(attr.attributeId)}
                                                        className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                                                    >
                                                        <Trash2 className="size-3" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <span className="text-xs font-bold text-slate-300 italic">No attributes added</span>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ProductAttributeTable;