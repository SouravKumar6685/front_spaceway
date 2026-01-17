import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Camera, ArrowRight, Loader2, Sparkles, 
  CheckCircle2, Box, Image as ImageIcon, Search,
  Clock, AlertCircle, ChevronRight
} from 'lucide-react';
import api from '../../api/axios';

const ImageDigitalization = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const loadPipeline = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products');
      // Sort: Pending/Review wale upar, Approved wale niche
      const sortedData = res.data.sort((a, b) => {
        if (a.studio_status === 'APPROVED') return 1;
        if (b.studio_status === 'APPROVED') return -1;
        return 0;
      });
      setProducts(sortedData);
    } catch (err) {
      console.error("Pipeline sync failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadPipeline(); }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Booting Studio Pipeline...</p>
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] pb-32">
      
      {/* --- HEADER --- */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-6xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4 leading-none">
            <Camera size={56} className="text-orange-500" /> Studio Pipeline
          </h1>
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic ml-2">
            Active Digitalization Queue / Real-time Sync
          </p>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
          <input 
            type="text" 
            placeholder="Search SKU..." 
            className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-xs font-bold outline-none focus:ring-2 ring-orange-100 w-80 shadow-sm transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* --- STATS BAR --- */}
      <div className="flex gap-4 mb-10">
         <div className="bg-gray-900 text-white px-6 py-3 rounded-2xl flex items-center gap-3 shadow-lg">
            <Box size={16} className="text-orange-500"/>
            <span className="text-[10px] font-black uppercase">Total: {products.length} Items</span>
         </div>
         <div className="bg-orange-50 text-orange-600 px-6 py-3 rounded-2xl flex items-center gap-3 border border-orange-100">
            <Clock size={16}/>
            <span className="text-[10px] font-black uppercase">Pending: {products.filter(p => p.studio_status !== 'APPROVED').length}</span>
         </div>
      </div>

      {/* --- LIVE QUEUE (Cards as Rows) --- */}
      <div className="space-y-4">
        {filteredProducts.length > 0 ? filteredProducts.map((p) => {
          const isApproved = p.studio_status === "APPROVED";
          const isInReview = p.studio_status === "REVIEW";
          
          return (
            <div 
              key={p.id} 
              className={`group relative bg-white border rounded-[32px] p-2 pr-8 flex items-center justify-between transition-all hover:shadow-2xl hover:translate-x-2 
              ${isApproved ? 'border-emerald-100 bg-emerald-50/20' : 'border-gray-100 hover:border-orange-200'}`}
            >
              <div className="flex items-center gap-8">
                {/* 1. Icon/ID Section */}
                <div className={`w-20 h-20 rounded-[24px] flex flex-col items-center justify-center font-mono text-[10px] font-black shadow-inner
                  ${isApproved ? 'bg-emerald-500 text-white' : 'bg-gray-900 text-orange-500'}`}>
                   <ImageIcon size={20} className="mb-1 opacity-50"/>
                   {p.id.split('-')[1] || p.id.slice(-3)}
                </div>

                {/* 2. Meta Section */}
                <div className="flex flex-col">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-gray-100 text-gray-400 rounded tracking-widest">{p.category}</span>
                    {isApproved && <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-emerald-500 text-white rounded animate-pulse">Mastered</span>}
                  </div>
                  <h3 className="text-xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{p.name}</h3>
                  <p className="text-[10px] font-bold text-gray-400 mt-2 uppercase font-mono">System Ref: {p.id}</p>
                </div>
              </div>

              {/* 3. Status Badge Column */}
              <div className="flex items-center gap-12">
                <div className="flex flex-col items-end">
                  <p className="text-[8px] font-black text-gray-300 uppercase tracking-[0.2em] mb-1">Studio Status</p>
                  {isApproved ? (
                    <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase">
                      <CheckCircle2 size={16} /> All Assets Approved
                    </div>
                  ) : isInReview ? (
                    <div className="flex items-center gap-2 text-blue-500 font-black text-[10px] uppercase">
                      <Clock size={16} /> Pending QC Review
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-orange-500 font-black text-[10px] uppercase">
                      <AlertCircle size={16} /> Needs Shot / Upload
                    </div>
                  )}
                </div>

                {/* 4. Action Button */}
                <button 
                  onClick={() => navigate(`/studio/dashboard/${p.id}`)}
                  className={`w-14 h-14 rounded-full flex items-center justify-center transition-all active:scale-90 shadow-lg
                    ${isApproved ? 'bg-emerald-500 text-white hover:bg-emerald-600' : 'bg-gray-900 text-white hover:bg-orange-500'}`}
                >
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>
          );
        }) : (
          <div className="py-20 text-center flex flex-col items-center opacity-20">
             <Sparkles size={64} className="mb-4" />
             <h3 className="text-2xl font-black uppercase">No Products in Pipeline</h3>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageDigitalization;