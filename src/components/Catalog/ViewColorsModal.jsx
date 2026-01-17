import React from 'react';
import { X } from 'lucide-react';

const ViewColorsModal = ({ isOpen, product, onClose }) => {
  if (!isOpen || !product) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-white p-8 rounded-[32px] w-full max-w-xs shadow-2xl relative animate-in zoom-in duration-200">
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-300 hover:text-black"><X size={18}/></button>
        <h3 className="text-lg font-black uppercase italic mb-2 tracking-tighter">{product.name}</h3>
        <p className="text-[9px] font-bold text-gray-400 uppercase mb-6 tracking-widest">Linked Tones</p>
        <div className="flex flex-wrap gap-2">
          {product.colors?.length > 0 ? product.colors.map(c => (
            <span key={c} className="bg-gray-900 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase">{c}</span>
          )) : <p className="text-gray-300 text-[10px] font-bold uppercase">No variants found</p>}
        </div>
      </div>
    </div>
  );
};

export default ViewColorsModal;