import React from 'react';
import { Check, ArrowRight, Download, X, MapPin } from 'lucide-react';
import { jsPDF } from 'jspdf'; 
import autoTable from 'jspdf-autotable';

const OrderSuccessModal = ({ onClose, total, address, orderId, items }) => {
  
  const handleDownloadInvoice = () => {
    try {
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });

      // --- BRANDING ---
      doc.setFontSize(22);
      doc.setTextColor(79, 70, 229); 
      doc.text("SHOPSPHERE", 14, 20);
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text("OFFICIAL INVOICE", 14, 28);
      doc.setDrawColor(230);
      doc.line(14, 32, 196, 32);

      // --- ORDER INFO ---
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Order ID: ${orderId || 'CONFIRMED'}`, 14, 45);
      doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 52);

      // --- SHIPPING ADDRESS ---
      doc.setFontSize(11);
      doc.setFont("helvetica", "bold");
      doc.text("Shipping Address:", 14, 65);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(80);
      const splitAddress = doc.splitTextToSize(address || "Address not provided", 100);
      doc.text(splitAddress, 14, 72);

      // --- MAPPING DATA FOR PDF TABLE ---
      const tableRows = (items || []).map(item => [
        item.name || "Product",                    // Column 1: Name
        item.quantity || 1,                        // Column 2: Quantity
        `INR ${item.price || 0}`,                  // Column 3: Unit Price
        `INR ${( (item.quantity || 1) * (item.price || 0) ).toFixed(2)}` // Column 4: Total
      ]);

      //GENERATE THE TABLE
      autoTable(doc, {
        startY: 90,
        head: [['Product Name', 'Qty', 'Unit Price', 'Total']],
        body: tableRows,
        foot: [['', '', 'Grand Total', `INR ${total}`]],
        theme: 'grid',
        headStyles: { fillColor: [79, 70, 229], textColor: [255], fontStyle: 'bold' },
        footStyles: { fillColor: [241, 245, 249], textColor: [0], fontStyle: 'bold' },
        styles: { fontSize: 9, cellPadding: 3 },
      });

      const finalY = doc.lastAutoTable.finalY || 150;
      doc.setFontSize(9);
      doc.setTextColor(150);
      doc.text("Thank you for shopping with ShopSphere!", 14, finalY + 15);

      doc.save(`ShopSphere_Invoice_${orderId || 'Order'}.pdf`);
      
    } catch (error) {
      console.error("PDF Error:", error);
      alert("Error generating PDF. Please check the console.");
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden relative p-8 animate-in zoom-in-95">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-slate-400 hover:bg-slate-100 rounded-full">
          <X className="size-5" />
        </button>

        <div className="text-center mb-6">
          <div className="mx-auto size-20 bg-emerald-500 rounded-full flex items-center justify-center text-white mb-4 shadow-lg">
            <Check className="size-10 stroke-[3]" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 uppercase">Success!</h2>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">
            Order # {orderId ? orderId.toString().substring(0, 8) : "PROCESSING"}
          </p>
        </div>

        <div className="bg-slate-50 rounded-[1.5rem] p-6 mb-6 border border-slate-100 space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Payment</span>
            <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded">COD</span>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[9px] font-black text-slate-400 uppercase">
              <MapPin className="size-3" /> Shipping To
            </div>
            <p className="text-[11px] font-medium text-slate-600 italic leading-tight">
              {address}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-between items-center">
            <span className="text-xs font-black text-slate-900 uppercase">Grand Total</span>
            <span className="text-xl font-black text-indigo-600">₹{total}</span>
          </div>
        </div>

        <div className="space-y-3">
          <button 
            onClick={handleDownloadInvoice}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all shadow-lg"
          >
            <Download className="size-4" /> Download Invoice (PDF)
          </button>
          
          <button 
            onClick={onClose}
            className="w-full bg-slate-900 text-white py-4 rounded-xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 transition-all"
          >
            Back to Shopping <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessModal;