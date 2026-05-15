import React from 'react';
import { ShoppingBag, Clock, Ban, ShieldCheck, ArrowRight } from 'lucide-react';
import SellerOnboardingModal from './modals/SellerOnboardingModal';

const SellerStatusCard = ({ status, onOpenModal, onSwitch, isModalOpen, onCloseModal, onApply, isLoading, serverError }) => {
  if (status === 'none') {
    return (
      <div className="bg-slate-900 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden group">
        <h3 className="text-lg font-black mb-2 relative z-10">Start Selling</h3>
        <p className="text-slate-400 text-xs mb-4 relative z-10">Apply to become a verified merchant.</p>
        <button onClick={onOpenModal} className="w-full bg-white text-slate-900 py-3 rounded-xl font-black text-xs uppercase tracking-widest relative z-10">
          Apply Now
        </button>
        <SellerOnboardingModal isOpen={isModalOpen} onClose={onCloseModal} onApply={onApply} isLoading={isLoading} serverError={serverError} />
        <ShoppingBag className="absolute -bottom-4 -right-4 size-24 text-white opacity-5" />
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6">
        <div className="flex items-center gap-2 text-amber-600 mb-2">
          <Clock className="size-4 animate-pulse" />
          <h3 className="text-sm font-black uppercase">Approval Pending</h3>
        </div>
        <p className="text-amber-700/70 text-[11px] font-medium leading-relaxed">
          Your seller application is being reviewed by the Admin.
        </p>
      </div>
    );
  }

  if (status === 'suspended') {
    return (
      <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6">
        <div className="flex items-center gap-2 text-rose-600 mb-2">
          <Ban className="size-4" />
          <h3 className="text-sm font-black uppercase">Suspended</h3>
        </div>
        <p className="text-rose-700/70 text-[11px] font-medium">Privileges revoked due to compliance issues.</p>
      </div>
    );
  }

  // if (status === 'approved') {
  //   return (
  //     <div className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-100">
  //       <div className="flex items-center gap-2 mb-3">
  //         <ShieldCheck className="size-5 text-blue-200" />
  //         <h3 className="text-sm font-black uppercase tracking-tighter">Verified Merchant</h3>
  //       </div>
  //       <button onClick={onSwitch} className="w-full bg-white text-blue-600 py-3 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2">
  //         Switch to Seller <ArrowRight className="size-4" />
  //       </button>
  //     </div>
  //   );
  // }

  return null;
};

export default SellerStatusCard;