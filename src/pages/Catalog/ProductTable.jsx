import React, { useState } from 'react';
import { Edit2, Trash2, Box, Package, AlertTriangle, CheckCircle, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ViewColorsModal from './ViewColorsModal';

const ProductTable = ({ products, onDelete }) => {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const navigate = useNavigate();

  const getTotalStock = (product) => {
    if (!product.zone_data) return 0;
    const { green = 0, orange = 0, red = 0 } = product.zone_data;
    return green + orange + red;
  };

  const getStockStatus = (product) => {
    // 🚀 Logic: Default status base on a primary location or summary
    // Typically, you'd show the status of the "FARIDABAD-WH" by default
    const primaryData = product.listing["FARIDABAD-WH"] || {};
    const total = (primaryData.green || 0) + (primaryData.orange || 0) + (primaryData.red || 0);
    
    if (total === 0) return { text: 'No Stock', bgColor: 'bg-gray-100', textColor: 'text-gray-600' };
    if ((primaryData.green || 0) === 0) return { text: 'Low/Restock', bgColor: 'bg-amber-100', textColor: 'text-amber-700' };
    
    return { text: 'In Stock', bgColor: 'bg-emerald-100', textColor: 'text-emerald-600' };
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="text-gray-400 text-[11px] font-black uppercase tracking-[0.1em] border-b border-gray-100 bg-gray-50/50">
            <th className="px-6 py-5">Model / Product</th>
            <th className="px-6 py-5">Price</th>
            <th className="px-6 py-5 text-center">Variants</th>
            <th className="px-6 py-5 text-center">Zone (Z/R/B) & Levels</th>
            <th className="px-6 py-5 text-center">Stock Status</th>
            <th className="px-6 py-5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {products.map((product) => {
            const status = getStockStatus(product);
            return (
              <tr key={product.id} className="hover:bg-gray-50/80 transition-colors group">
                <td className="px-6 py-5">
                  <p className="font-mono text-[10px] font-black text-[#D97706]">{product.id}</p>
                  <p className="font-black text-gray-800 text-sm uppercase leading-tight">{product.name}</p>
                </td>

                <td className="px-6 py-5 font-black text-emerald-600 text-sm italic">
                  ₹{product.price || '0'}
                </td>

                <td className="px-6 py-5 text-center">
                  <button onClick={() => setSelectedProduct(product)} className="bg-gray-900 text-white px-3 py-1.5 rounded-lg text-[10px] font-black uppercase hover:bg-orange-600 transition-all">
                    {product.colors?.length || 0} Colors
                  </button>
                </td>

                {/* 🚀 ZONE & MULTI-LEVEL STOCK COLUMN */}
                <td className="px-6 py-5 text-center">
                  <div className="flex flex-col items-center gap-1.5">
                    {/* Placement ID */}
                    <div className="flex items-center gap-1 text-[10px] font-black text-gray-400 uppercase tracking-tighter">
                      <MapPin size={10} className="text-gray-300" />
                      {product.listing?.zone || '-'}/{product.listing?.rack || '-'}/{product.listing?.bin || '-'}
                    </div>
                    
                    {/* Color Coded Numbers */}
                    <div className="flex items-center gap-3 px-3 py-1 bg-gray-50 rounded-full border border-gray-100">
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black text-emerald-500 leading-none">{product.zone_data?.green || 0}</span>
                        <div className="w-1 h-1 bg-emerald-500 rounded-full mt-0.5 opacity-40"></div>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black text-orange-500 leading-none">{product.zone_data?.orange || 0}</span>
                        <div className="w-1 h-1 bg-orange-500 rounded-full mt-0.5 opacity-40"></div>
                      </div>
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-black text-rose-500 leading-none">{product.zone_data?.red || 0}</span>
                        <div className="w-1 h-1 bg-rose-500 rounded-full mt-0.5 opacity-40"></div>
                      </div>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-5">
                  <div className={`mx-auto px-3 py-1.5 rounded-full text-[9px] font-black uppercase flex items-center justify-center gap-1.5 w-fit ${status.bgColor} ${status.textColor} shadow-sm border border-black/5`}>
                    {status.icon} {status.text}
                  </div>
                </td>

                <td className="px-6 py-5 text-right">
                  <div className="flex justify-end gap-1">
                    <button onClick={() => navigate(`/catalog/${product.id}`)} className="p-2.5 hover:bg-orange-50 text-gray-400 hover:text-orange-500 rounded-xl transition-all"><Edit2 size={16} /></button>
                    <button onClick={() => onDelete(product.id)} className="p-2.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-all"><Trash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <ViewColorsModal isOpen={!!selectedProduct} product={selectedProduct} onClose={() => setSelectedProduct(null)} />
    </div>
  );
};

export default ProductTable;