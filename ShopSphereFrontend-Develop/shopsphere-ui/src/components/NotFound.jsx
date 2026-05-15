import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="max-w-md w-full text-center">
        {/* Large 404 Header */}
        <div className="relative mb-8">
          <h1 className="text-[120px] font-black text-slate-900 leading-none opacity-5">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <Search className="size-20 text-blue-600 animate-bounce" strokeWidth={3} />
          </div>
        </div>

        <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight mb-4">
          Route Not Found
        </h2>
        
        <p className="text-slate-500 font-bold text-sm mb-10 leading-relaxed px-4">
          The path you are looking for doesn't exist in the <span className="text-blue-600">ShopSphere</span> ecosystem. 
          It might have been moved or deleted.
        </p>

        <div className="flex flex-col gap-3">
          <button 
            onClick={() => navigate('/')}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-xl shadow-slate-200 active:scale-95"
          >
            <Home className="size-5" /> Return Home
          </button>
          
          <button 
            onClick={() => navigate(-1)}
            className="w-full bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
          >
            <ArrowLeft className="size-5" /> Go Back
          </button>
        </div>

        <div className="mt-12">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">
            ShopSphere Global Distribution
          </span>
        </div>
      </div>
    </div>
  );
};

export default NotFound;