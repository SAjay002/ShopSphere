import React from "react";
import { X, Star } from "lucide-react";
import ErrorMsg from '../../ErrorMessage/ErrorMsg';
export const RatingModal = ({ 
  isOpen, onClose, rating, setRating, onSubmit, serverError, isLoading 
}) => {
  if (!isOpen) return null;
  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit(formData.get("review"));
  };
  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[70] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-10 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-8 right-8 text-slate-300 hover:text-slate-900 transition-colors"
        >
          <X size={24} />
        </button>

        <h3 className="text-2xl font-black mb-6 italic uppercase text-slate-900">
          Rate Product
        </h3>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex justify-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="focus:outline-none transition-transform hover:scale-110 active:scale-90"
              >
                <Star
                  size={36}
                  fill={rating >= star ? "#F59E0B" : "none"}
                  stroke={rating >= star ? "#F59E0B" : "#CBD5E1"}
                  strokeWidth={2}
                />
              </button>
            ))}
          </div>
          <div className="pt-2">
             <ErrorMsg msg={serverError} />
          </div>
          <button
            type="submit"
            className="w-full p-5 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase hover:bg-blue-600 transition-all shadow-xl"
          >
            Submit Feedback
          </button>
        </form>
      </div>
    </div>
  );
};
