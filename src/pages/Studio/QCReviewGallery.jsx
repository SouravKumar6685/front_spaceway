import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, CheckCircle2, XCircle, Loader2, 
  ArrowLeft, ArrowRight, Search, Box, Image as ImageIcon,
  History, AlertCircle, Filter
} from 'lucide-react';
import api from '../../api/axios';

const QCReviewGallery = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeProduct, setActiveProduct] = useState(null); // Detail view toggle

  // 1. Load All Products for the Ledger
  const loadLedger = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products');
      // Sorting: Pehle Rejected/Pending wale, fir Fully Approved
      const sorted = res.data.sort((a, b) => {
        const aRej = Object.values(a.photo_statuses || {}).includes("REJECTED");
        const bRej = Object.values(b.photo_statuses || {}).includes("REJECTED");
        return bRej - aRej;
      });
      setProducts(sorted);
    } catch (err) {
      console.error("Ledger sync failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadLedger(); }, []);

  // 2. Search Logic
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 3. Logic: Categorize assets of the selected product
  const assetsByStatus = useMemo(() => {
    if (!activeProduct || !activeProduct.assets) return { approved: [], rejected: [] };
    const approved = [];
    const rejected = [];

    Object.entries(activeProduct.assets).forEach(([key, url]) => {
      const status = activeProduct.photo_statuses?.[key];
      const assetData = { key, url, label: key.replace(/_/g, ' ') };
      if (status === 'APPROVED') approved.push(assetData);
      else if (status === 'REJECTED') rejected.push(assetData);
    });
    return { approved, rejected };
  }, [activeProduct]);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="animate-spin text-emerald-500 mb-4" size={48} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Accessing Quality Database...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] pb-32">
      
      {/* Detail View Header (Sirf tab dikhega jab product select ho) */}
      {activeProduct ? (
        <div className="animate-in slide-in-from-left-4 duration-500">
          <button 
            onClick={() => setActiveProduct(null)}
            className="flex items-center gap-2 text-gray-400 hover:text-emerald-600 text-[10px] font-black uppercase tracking-widest mb-10 transition-all"
          >
            <ArrowLeft size={14} /> Back to Quality Registry
          </button>
          
          <div className="bg-gray-900 rounded-[48px] p-10 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 mb-16 border border-gray-800 relative overflow-hidden">
             <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <span className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-[9px] font-black uppercase italic tracking-widest">Audit Active</span>
                  <span className="text-gray-500 font-mono text-xs uppercase tracking-tighter">SKU: {activeProduct.id}</span>
                </div>
                <h2 className="text-5xl font-black uppercase italic tracking-tighter leading-none">{activeProduct.name}</h2>
             </div>
             <div className="text-right relative z-10">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Overall Integrity</p>
                <p className="text-3xl font-black text-emerald-400 leading-none">
                  {assetsByStatus.approved.length} / {Object.keys(activeProduct.assets || {}).length} Verified
                </p>
             </div>
             <ShieldCheck className="absolute -right-10 -bottom-10 text-white/5" size={250} />
          </div>

          {/* Ledger Content: Approved vs Rejected */}
          <div className="space-y-20">
             {/* APPROVED GRID */}
             <section>
                <div className="flex items-center justify-between mb-8 border-b border-emerald-100 pb-6">
                   <div className="flex items-center gap-4">
                      <div className="bg-emerald-500 text-white p-3 rounded-2xl shadow-lg shadow-emerald-500/20"><CheckCircle2 size={24}/></div>
                      <h3 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">Verified Assets</h3>
                   </div>
                   <span className="bg-emerald-50 text-emerald-600 px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest border border-emerald-100">
                     {assetsByStatus.approved.length} Master Frames
                   </span>
                </div>
                {assetsByStatus.approved.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {assetsByStatus.approved.map((img) => (
                      <div key={img.key} className="group relative aspect-[3/4] bg-white rounded-[32px] border border-gray-100 overflow-hidden shadow-sm hover:shadow-2xl hover:border-emerald-200 transition-all p-2">
                        <img src={`http://localhost:8000${img.url}`} className="w-full h-full object-cover rounded-[24px]" alt="approved" />
                        <div className="absolute inset-0 bg-gradient-to-t from-emerald-900/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5">
                           <p className="text-[8px] font-black text-white uppercase tracking-widest truncate">{img.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center bg-gray-50 rounded-[48px] border-2 border-dashed border-gray-200 text-gray-300 font-black uppercase tracking-widest text-[10px]">No verified frames available</div>
                )}
             </section>

             {/* REJECTED GRID */}
             <section>
                <div className="flex items-center justify-between mb-8 border-b border-rose-100 pb-6">
                   <div className="flex items-center gap-4">
                      <div className="bg-rose-500 text-white p-3 rounded-2xl shadow-lg shadow-rose-500/20"><AlertCircle size={24}/></div>
                      <h3 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">Revision Ledger</h3>
                   </div>
                   <span className="bg-rose-50 text-rose-600 px-5 py-2 rounded-2xl text-xs font-black uppercase tracking-widest border border-rose-100">
                     {assetsByStatus.rejected.length} Corrections Pending
                   </span>
                </div>
                {assetsByStatus.rejected.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {assetsByStatus.rejected.map((img) => (
                      <div key={img.key} className="group relative aspect-[3/4] bg-white rounded-[32px] border border-rose-100 overflow-hidden shadow-sm hover:shadow-2xl transition-all p-2 grayscale">
                        <img src={`http://localhost:8000${img.url}`} className="w-full h-full object-cover rounded-[24px] opacity-60" alt="rejected" />
                        <div className="absolute top-4 right-4 bg-rose-500 text-white p-1.5 rounded-full shadow-lg"><AlertCircle size={14}/></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-rose-900/80 to-transparent flex items-end p-5">
                           <p className="text-[8px] font-black text-white uppercase tracking-widest truncate">{img.label}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center bg-gray-50 rounded-[48px] border-2 border-dashed border-gray-200 text-gray-300 font-black uppercase tracking-widest text-[10px]">Clean Audit: No rejections found</div>
                )}
             </section>
          </div>
        </div>
      ) : (
        /* --- LIST VIEW: THE QUALITY PIPELINE --- */
        <div className="animate-in fade-in duration-700">
          <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h1 className="text-6xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4 leading-none">
                <ShieldCheck size={56} className="text-emerald-500" /> Quality Ledger
              </h1>
              <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic ml-2">
                Unified Asset Audit / Digital Integrity Terminal
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
              <input 
                type="text" 
                placeholder="Find Audit Entry..." 
                className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-emerald-50 w-80 shadow-sm transition-all"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Status Filters Bar */}
          <div className="flex gap-4 mb-10">
             <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-lg">
                <Box size={16} className="text-emerald-500"/>
                <span className="text-[10px] font-black uppercase">Registry: {products.length} Items</span>
             </div>
             <div className="bg-emerald-50 text-emerald-600 px-6 py-3 rounded-2xl flex items-center gap-3 border border-emerald-100">
                <CheckCircle2 size={16}/>
                <span className="text-[10px] font-black uppercase">Verified: {products.filter(p => p.studio_status === 'APPROVED').length}</span>
             </div>
          </div>

          {/* The Rows (Cards as Rows) */}
          <div className="space-y-4">
            {filteredProducts.length > 0 ? filteredProducts.map((p) => {
              const approvedCount = Object.values(p.photo_statuses || {}).filter(s => s === 'APPROVED').length;
              const rejectedCount = Object.values(p.photo_statuses || {}).filter(s => s === 'REJECTED').length;
              const hasRejections = rejectedCount > 0;
              const isFullDone = p.studio_status === "APPROVED";

              return (
                <div 
                  key={p.id} 
                  onClick={() => setActiveProduct(p)}
                  className={`group relative bg-white border rounded-[32px] p-2 pr-10 flex items-center justify-between transition-all cursor-pointer hover:translate-x-2 
                  ${isFullDone ? 'border-emerald-100 bg-emerald-50/10' : hasRejections ? 'border-rose-100 hover:border-rose-500' : 'border-gray-100 hover:border-emerald-500'}`}
                >
                  <div className="flex items-center gap-8">
                    {/* Visual ID */}
                    <div className={`w-20 h-20 rounded-[24px] flex flex-col items-center justify-center font-mono text-[11px] font-black shadow-inner
                      ${isFullDone ? 'bg-emerald-500 text-white' : hasRejections ? 'bg-rose-500 text-white' : 'bg-gray-900 text-emerald-400'}`}>
                       <ShieldCheck size={20} className="mb-1 opacity-50"/>
                       {p.id.split('-')[1] || p.id.slice(-3)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-gray-100 text-gray-400 rounded tracking-widest">{p.category}</span>
                        {hasRejections && <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-rose-100 text-rose-600 rounded">Action Required</span>}
                      </div>
                      <h3 className="text-xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{p.name}</h3>
                      <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase font-mono">Reference Node: {p.id}</p>
                    </div>
                  </div>

                  {/* Right Status Meta */}
                  <div className="flex items-center gap-12 text-right">
                    <div className="flex flex-col">
                      <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest mb-1">Verified Audit</p>
                      <div className={`flex items-center justify-end gap-2 font-black text-[11px] uppercase 
                        ${isFullDone ? 'text-emerald-600' : hasRejections ? 'text-rose-500' : 'text-orange-500'}`}>
                         {approvedCount} Frames Ready <ChevronRight size={14}/>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div className="py-40 text-center flex flex-col items-center opacity-20">
                 <History size={80} className="mb-4" />
                 <h3 className="text-2xl font-black uppercase tracking-tighter">Quality Registry Empty</h3>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Simple Chevron for the rows
const ChevronRight = ({size}) => <ArrowRight size={size || 16} />;

export default QCReviewGallery;