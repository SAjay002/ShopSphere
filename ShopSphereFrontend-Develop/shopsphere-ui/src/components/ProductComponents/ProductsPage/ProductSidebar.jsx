import React, { useState } from 'react';
import { ChevronRight, Filter, X, RotateCcw } from 'lucide-react';
import PropTypes from 'prop-types';

const ProductSidebar = ({
    categories, selectedCategory, onCategoryChange,
    priceRange, setPriceRange, onPriceFilter, serverError,
    onResetFilters
}) => {
    const [isOpen, setIsOpen] = useState(false);

    return (

        <div className="h-full ml-2 flex flex-col">

            <div className="md:hidden mb-4 shrink-0">
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between bg-white border border-slate-200 p-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-sm"
                >
                    <span className="flex items-center gap-2">
                        <Filter className="size-4" /> {isOpen ? 'Close Filters' : 'Filters & Categories'}
                    </span>
                    {isOpen ? <X className="size-4" /> : <ChevronRight className="size-4" />}
                </button>
            </div>

            <aside className={`
                ${isOpen ? 'flex' : 'hidden'} 
                md:flex w-full md:w-64 flex-col flex-shrink-0 h-full overflow-hidden
                bg-white md:bg-transparent p-6 md:p-0 rounded-2xl md:rounded-none 
                border border-slate-100 md:border-none shadow-xl md:shadow-none
                animate-in fade-in slide-in-from-top-4 duration-300 md:animate-none
            `}>

                <div className="flex flex-col flex-1 min-h-0">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-4 flex items-center justify-between shrink-0">
                        Categories
                    </h3>

                    <div className="space-y-2 flex-1 overflow-y-auto pr-2 no-scrollbar">
                        <label className="flex items-center gap-3 group cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-all">
                            <input
                                type="radio"
                                name="category"
                                checked={selectedCategory === 'all'}
                                onChange={() => {
                                    onCategoryChange('all');
                                    if (window.innerWidth < 768) setIsOpen(false);
                                }}
                                className="size-4 border-slate-300 text-slate-900 focus:ring-slate-900"
                            />
                            <span className={`text-sm font-bold transition-colors ${selectedCategory === 'all' ? 'text-slate-900' : 'text-slate-500'}`}>
                                All Products
                            </span>
                        </label>

                        {categories.map(cat => (
                            <label key={cat.categoryId} className="flex items-center gap-3 group cursor-pointer p-2 rounded-lg hover:bg-slate-50 transition-all">
                                <input
                                    type="radio"
                                    name="category"
                                    checked={selectedCategory === cat.categoryId}
                                    onChange={() => {
                                        onCategoryChange(cat.categoryId);
                                        if (window.innerWidth < 768) setIsOpen(false);
                                    }}
                                    className="size-4 border-slate-300 text-slate-900 focus:ring-slate-900"
                                />
                                <span className={`text-sm font-bold transition-colors ${selectedCategory === cat.categoryId ? 'text-slate-900' : 'text-slate-500'}`}>
                                    {cat.name}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-200 shrink-0">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Price Range</h3>
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="text-[10px] font-black text-blue-600 hover:text-blue-800 uppercase tracking-widest flex items-center gap-1.5 transition-all active:scale-90"
                        >
                            <RotateCcw className="size-3" /> Reset
                        </button>
                    </div>
                    <form onSubmit={(e) => {
                        onPriceFilter(e);
                        if (window.innerWidth < 768) setIsOpen(false);
                    }} className="space-y-4">
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
                                <input
                                    type="number"
                                    placeholder="Min"
                                    value={priceRange.min}
                                    onChange={(e) => setPriceRange({ ...priceRange, min: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-7 pr-2 text-xs font-bold outline-none focus:border-slate-900 transition-all"
                                />
                            </div>
                            <span className="text-slate-400 font-bold">-</span>
                            <div className="relative flex-1">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">₹</span>
                                <input
                                    type="number"
                                    placeholder="Max"
                                    value={priceRange.max}
                                    onChange={(e) => setPriceRange({ ...priceRange, max: e.target.value })}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-7 pr-2 text-xs font-bold outline-none focus:border-slate-900 transition-all"
                                />
                            </div>
                        </div>

                        {serverError && (
                            <p className="text-[10px] font-black uppercase text-red-500 animate-pulse bg-red-50 p-2 rounded-lg border border-red-100">
                                {serverError}
                            </p>
                        )}

                        <button type="submit" className="w-full bg-slate-900 text-white text-[10px] font-black uppercase py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 shadow-lg shadow-slate-200 active:scale-95">
                            Apply Filter <ChevronRight className="size-3" />
                        </button>
                    </form>
                </div>
            </aside>
        </div>
    );
};

ProductSidebar.propTypes = {
    categories: PropTypes.array.isRequired,
    selectedCategory: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    onCategoryChange: PropTypes.func.isRequired,
    priceRange: PropTypes.shape({
        min: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        max: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
    }).isRequired,
    setPriceRange: PropTypes.func.isRequired,
    onPriceFilter: PropTypes.func.isRequired,
    onResetFilters: PropTypes.func.isRequired,
    serverError: PropTypes.string
};

export default ProductSidebar;