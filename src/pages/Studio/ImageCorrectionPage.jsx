import React, { useState, useEffect } from 'react';
import { 
  CameraOff, MessageSquare, ArrowRight, RefreshCcw, 
  Loader2, Search, AlertCircle, Image as ImageIcon, 
  History, CheckCircle2
} from 'lucide-react';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';

const ImageCorrectionPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const loadRejections = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products');
      // 🚀 LOGIC: Sirf wahi products filter karo jinme kam se kam ek REJECTED asset ho
      const rejectedItems = res.data.filter(p => 
        p.photo_statuses && Object.values(p.photo_statuses).includes("REJECTED")
      );
      setProducts(rejectedItems);
    } catch (err) {
      toast.error("Failed to sync rejections");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRejections(); }, []);

  // Filter based on search
  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-orange-500" size={48} />
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] pb-20 font-sans">
      
      {/* --- HEADER SECTION --- */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4 leading-none">
            <CameraOff size={56} className="text-rose-500" /> Correction Terminal
          </h1>
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic">
            Rejected SKU Asset Re-shoot Pipeline
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input 
              type="text" 
              placeholder="Search SKU or Name..." 
              className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-xs font-bold outline-none focus:ring-2 ring-orange-100 w-80 shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={loadRejections} className="p-4 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 shadow-sm transition-all active:scale-90">
            <RefreshCcw size={20} />
          </button>
        </div>
      </div>

      {/* --- MAIN CONTENT: GRID OF REJECTIONS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {filteredProducts.length > 0 ? filteredProducts.map(p => {
          // Identify which exact slots are rejected
          const rejectedSlots = Object.entries(p.photo_statuses || {})
            .filter(([_, status]) => status === "REJECTED")
            .map(([key, _]) => key);

          return (
            <div key={p.id} className="bg-white rounded-[48px] border border-gray-100 shadow-xl overflow-hidden flex flex-col group hover:border-orange-200 transition-all">
              
              <div className="p-8 pb-0">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{p.name}</h3>
                    <p className="text-[10px] font-bold text-orange-500 font-mono mt-2 uppercase tracking-widest">{p.id} • {p.category}</p>
                  </div>
                  <div className="bg-rose-50 text-rose-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter border border-rose-100">
                    {rejectedSlots.length} Fixes Pending
                  </div>
                </div>

                {/* List of Rejected Frames */}
                <div className="space-y-3 mb-8">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Issues Identified by QC:</p>
                  {rejectedSlots.map(slotKey => {
                    const [color, type, index] = slotKey.split('_');
                    return (
                      <div key={slotKey} className="bg-gray-50 border border-gray-100 p-4 rounded-3xl flex items-center justify-between group-hover:bg-rose-50/20 transition-all">
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-white border border-gray-100 flex items-center justify-center text-rose-500 shadow-sm">
                             <ImageIcon size={18} />
                           </div>
                           <div>
                              <p className="text-[10px] font-black uppercase text-gray-800 leading-none">{color} {type} #{index}</p>
                              <p className="text-[8px] font-bold text-gray-400 uppercase mt-1">Frame ID: {slotKey}</p>
                           </div>
                         </div>
                         <div className="p-2 bg-white rounded-lg border border-gray-100"><AlertCircle size={14} className="text-rose-500" /></div>
                      </div>
                    );
                  })}
                </div>

                {/* Last QC Comment Snippet */}
                {p.comments?.length > 0 && (
                   <div className="bg-orange-50 border border-orange-100 p-5 rounded-3xl mb-8 relative">
                      <MessageSquare className="absolute -top-3 -right-2 text-orange-200" size={32} />
                      <p className="text-[8px] font-black text-orange-600 uppercase mb-2">Internal Correction Note:</p>
                      <p className="text-[11px] font-bold text-gray-700 italic leading-relaxed">
                        "{p.comments[p.comments.length - 1].text}"
                      </p>
                   </div>
                )}
              </div>

              {/* ACTION: Fix Asset */}
              <button 
                onClick={() => navigate(`/studio/upload/${p.id}`)}
                className="mt-auto w-full bg-gray-900 text-white py-6 flex items-center justify-center gap-3 font-black uppercase tracking-[0.2em] text-xs hover:bg-orange-600 transition-all group-hover:py-8"
              >
                Go to Upload Terminal <ArrowRight size={16} />
              </button>
            </div>
          );
        }) : (
          <div className="col-span-full py-40 text-center flex flex-col items-center">
            <div className="bg-emerald-50 p-10 rounded-[64px] mb-8 border-2 border-emerald-100 shadow-inner group transition-all">
               <CheckCircle2 className="text-emerald-500 group-hover:scale-110 transition-transform" size={100} />
            </div>
            <h3 className="text-5xl font-black uppercase italic tracking-tighter text-emerald-600">Pipeline Clear</h3>
            <p className="text-[11px] font-black text-gray-400 uppercase mt-4 tracking-[0.4em] italic opacity-60">No pending image corrections found in system</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageCorrectionPage;