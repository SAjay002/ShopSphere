import React from "react";
import { ArrowUpRight } from "lucide-react";

export const CategoryShare = ({
  categories,
  categoryPage,
  setCategoryPage,
  itemsPerPage,
}) => {
  const totalPages = Math.ceil(categories.length / itemsPerPage);
  const start = categoryPage * itemsPerPage;
  const paginatedCategories = categories.slice(start, start + itemsPerPage);
  const maxGmv = categories[0]?.gmv || 1;

  return (
    <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[500px]">
      <h4 className="text-lg font-bold text-slate-900 mb-8">Category Share</h4>
      <div className="flex-grow space-y-8">
        {paginatedCategories.map((cat, i) => (
          <div key={i} className="group">
            <div className="flex justify-between text-sm font-bold mb-2.5">
              <span className="text-slate-600 group-hover:text-blue-600 transition-colors">
                {cat.categoryName}
              </span>
              <span className="text-slate-900">
                ₹{cat.gmv.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full transition-all duration-1000"
                style={{ width: `${(cat.gmv / maxGmv) * 100}%` }}
              ></div>
            </div>
          </div>
        ))}
      </div>
      {totalPages > 1 && (
        <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
          <button
            onClick={() => setCategoryPage((p) => Math.max(0, p - 1))}
            className="p-2 hover:bg-slate-100 rounded-full transition-all"
          >
            <ArrowUpRight className="size-4 rotate-[-135deg]" />
          </button>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Page {categoryPage + 1} of {totalPages}
          </span>
          <button
            onClick={() =>
              setCategoryPage((p) => Math.min(totalPages - 1, p + 1))
            }
            className="p-2 hover:bg-slate-100 rounded-full transition-all"
          >
            <ArrowUpRight className="size-4 rotate-[45deg]" />
          </button>
        </div>
      )}
    </div>
  );
};
