import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileDown, FileSpreadsheet, ImageIcon, CheckCircle2, 
  Download, Zap, Barcode, Banknote, Layout, Layers,
  Loader2, Calendar, Globe, Building2, AlertCircle
} from 'lucide-react';
import api from '../../api/axios';

const InventoryHub = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- DYNAMIC DATE LOGIC ---
  const currentFormattedDate = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(new Date()); 
  }, []);

  useEffect(() => {
    const loadRegistry = async () => {
      try {
        const res = await api.get('/products');
        setProducts(res.data);
      } catch (err) {
        console.error("Registry fetch failed");
      } finally {
        setLoading(false);
      }
    };
    loadRegistry();
  }, []);

  const handleDownload = (type) => {
    // API Endpoints for Export (Make sure these are implemented in Backend)
    const urls = {
      seo: 'http://localhost:8000/api/products/export/csv',
      visual: 'http://localhost:8000/api/products/export/visual/excel' 
    };
    window.location.href = urls[type];
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] bg-white">
      <Loader2 className="animate-spin mb-4 text-[#D97706]" size={48} />
      <span className="font-black uppercase tracking-[0.2em] text-[10px] text-gray-400">Accessing Master Registry...</span>
    </div>
  );

  return (
    <div className="p-10 max-w-[1600px] mx-auto font-sans min-h-screen bg-[#FAFAFA] pb-20">
      
      {/* --- HEADER SECTION --- */}
      <div className="mb-16 flex justify-between items-start">
        <div>
          <h1 className="text-6xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4 leading-none">
            <FileDown className="text-orange-500" size={56} /> Distribution Hub
          </h1>
          <p className="text-gray-400 mt-4 text-sm font-bold uppercase tracking-[0.3em] flex items-center gap-2 italic ml-2">
            <Layers size={16} /> Multi-Channel Catalog Export Center
          </p>
        </div>
        <div className="bg-white border border-gray-100 p-6 rounded-[32px] shadow-xl text-right">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">System Health</p>
           <p className="text-xs font-black text-emerald-500 uppercase flex items-center justify-end gap-2">
             <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></div> Live Registry Sync
           </p>
        </div>
      </div>

      {/* --- MODULES: TWO MAIN EXPORT PATHS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        
        {/* OPTION 1: SEO MASTER MATRIX (CSV) */}
        <div className="bg-white rounded-[56px] border border-gray-100 p-12 shadow-2xl group hover:border-emerald-200 transition-all duration-500 relative">
          <div className="bg-emerald-50 text-emerald-600 p-6 rounded-[28px] w-fit mb-10 shadow-inner">
            <FileSpreadsheet size={40} />
          </div>
          <h3 className="text-4xl font-black uppercase tracking-tighter text-gray-900 mb-4 text-left italic">SEO Master Matrix</h3>
          <p className="text-sm text-gray-500 font-medium leading-relaxed mb-10 text-left">
            Complete high-density dataset with 22 structured columns. Optimized for instant ingestion into Amazon, Flipkart, and Myntra bulk listing tools.
          </p>
          
          <div className="space-y-4 mb-12">
            {['22 Marketplace Metadata Columns', 'SEO Optimized Content Logic', 'Automated SKU Expansion', 'Industry Standard Flat-file'].map(item => (
              <div key={item} className="flex items-center gap-3 text-[11px] font-black uppercase text-gray-400">
                <CheckCircle2 size={16} className="text-emerald-500" /> {item}
              </div>
            ))}
          </div>

          <button 
            onClick={() => handleDownload('seo')}
            className="w-full bg-[#1e7145] text-white py-8 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-xl hover:bg-emerald-700 hover:scale-[1.01] active:scale-95 transition-all"
          >
            <Download size={24} /> Export Marketplace CSV
          </button>
        </div>

        {/* OPTION 2: VISUAL CATALOG (XLSX WITH IMAGES) */}
        <div className="bg-gray-900 rounded-[56px] p-12 shadow-2xl group hover:shadow-orange-900/40 transition-all duration-500 relative overflow-hidden">
          <div className="bg-orange-500 text-white p-6 rounded-[28px] w-fit mb-10 shadow-lg">
            <ImageIcon size={40} />
          </div>
          <h3 className="text-4xl font-black uppercase tracking-tighter text-white mb-4 text-left italic">Visual Catalog Hub</h3>
          <p className="text-sm text-gray-400 font-medium leading-relaxed mb-10 text-left">
            Premium Excel sheet with **embedded photos** for visual verification. Includes variant mapping and unique SKU details for internal record keeping.
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-12">
            {[
              { label: 'Embedded Photos', icon: ImageIcon, color: 'text-orange-500' },
              { label: 'Price Tagging', icon: Banknote, color: 'text-emerald-500' },
              { label: 'Variant Matrix', icon: Barcode, color: 'text-blue-500' },
              { label: 'Content Ready', icon: CheckCircle2, color: 'text-yellow-500' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-[10px] font-black text-gray-300 uppercase bg-white/5 p-4 rounded-3xl border border-white/10 backdrop-blur-sm">
                <item.icon size={14} className={item.color}/> {item.label}
              </div>
            ))}
          </div>

          <button 
            onClick={() => handleDownload('visual')}
            className="w-full bg-orange-500 text-white py-8 rounded-[32px] font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-4 shadow-2xl hover:bg-orange-600 hover:scale-[1.01] active:scale-95 transition-all"
          >
            <Download size={24} /> Download Visual XLSX
          </button>
          <Layout className="absolute -right-10 -top-10 text-white/5" size={250} />
        </div>
      </div>

      {/* --- CONTENT REGISTRY TABLE --- */}
      <div className="bg-white rounded-[4rem] border border-gray-100 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-700">
        <div className="p-10 bg-gray-900 flex items-center justify-between border-b border-white/10 text-white">
            <h3 className="text-sm font-black uppercase tracking-[0.3em] flex items-center gap-3 text-orange-400">
              <Zap size={20} fill="currentColor" className="animate-pulse"/> Master Content Registry
            </h3>
            <span className="text-[10px] font-black uppercase tracking-widest px-5 py-2 bg-white/10 rounded-full border border-white/5">
              {products.length} Products in Pipeline
            </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[10px] font-black text-gray-400 uppercase tracking-widest bg-gray-50/50">
                <th className="px-12 py-8 border-b border-gray-100">Parent SKU Ref</th>
                <th className="px-12 py-8 border-b border-gray-100 text-orange-600">Sync Date</th>
                <th className="px-12 py-8 border-b border-gray-100 text-blue-600 text-center">Channels Active</th>
                <th className="px-12 py-8 border-b border-gray-100 text-emerald-600">Seller Entity</th>
                <th className="px-12 py-8 border-b border-gray-100 text-right">Unit MRP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {products.slice(0, 10).map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-12 py-8 font-mono text-xs font-black text-gray-900 uppercase">{p.id}</td>
                  <td className="px-12 py-8 font-black text-gray-400 text-[10px] uppercase">{p.listing?.date || 'N/A'}</td>
                  <td className="px-12 py-8 text-center">
                    <span className="bg-blue-50 text-blue-700 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase border border-blue-100 shadow-sm">
                      {p.listing?.platform || 'PENDING'}
                    </span>
                  </td>
                  <td className="px-12 py-8">
                    <span className="bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-xl text-[9px] font-black uppercase border border-emerald-100 italic">
                      {p.listing?.company || 'WAITING'}
                    </span>
                  </td>
                  <td className="px-12 py-8 font-black text-gray-900 text-sm text-right font-mono tracking-tighter">
                    ₹{p.price?.toLocaleString() || '0.00'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-12 flex items-center gap-3 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em] px-10">
        <AlertCircle size={14} className="text-orange-500" />
        Protocol Note: All generated flat-files follow standard ISO-8601 encoding for Marketplace Ingestion.
      </div>
    </div>
  );
};

export default InventoryHub;