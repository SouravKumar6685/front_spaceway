import React, { useState, useEffect, useCallback } from 'react';
// 🚀 Zaroori: useParams yahan se import hona chahiye
import { useParams, useNavigate, Link } from 'react-router-dom'; 
import { 
  Check, X, ArrowLeft, Loader2, MessageSquare, 
  Send, Camera, Video, ShieldCheck, Eye, Play, CheckCircle, XCircle 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';

const QCWorkflowTerminal = () => {
  // hooks initialization
  const { id } = useParams(); 
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [comment, setComment] = useState("");
  const [refreshKey, setRefreshKey] = useState(Date.now());
  const [isUpdating, setIsUpdating] = useState(false);
  const [allComments, setAllComments] = useState([]);

  // 🚀 Logic: Sync Data every 5 seconds
  const fetchData = useCallback(async (isInitial = false) => {
    try {
      const [pRes, cRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/comments`)
      ]);
      
      setProduct(pRes.data);
      setAllComments(pRes.data.comments || cRes.data || []);
      
      if (isInitial && pRes.data.colors?.length > 0) {
        setSelectedColor(pRes.data.colors[0]);
      }
    } catch (err) { 
      console.error(err);
      navigate('/studio/approve'); 
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchData(true);
    const interval = setInterval(() => fetchData(false), 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const updateAssetStatus = async (assetKey, status) => {
    setIsUpdating(true);
    try {
      await api.put(`/products/${id}/assets/status`, { asset_key: assetKey, status });
      toast.success(status === 'APPROVED' ? 'Frame Passed ✓' : 'Frame Rejected ✗');
      setRefreshKey(Date.now());
      fetchData(false);
    } catch { 
      toast.error('Update Failed'); 
    } finally { 
      setIsUpdating(false); 
    }
  };

  const postComment = async () => {
    if (!comment.trim()) return;
    try {
      const res = await api.post(`/products/${id}/comments`, { 
        text: comment, role: 'REVIEWER', color: selectedColor 
      });
      setAllComments(prev => [...prev, res.data]);
      setComment("");
    } catch { toast.error('Sync Error'); }
  };

  if (!product || !selectedColor) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-blue-600" size={56} />
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA]">
      
      {/* --- HEADER --- */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <Link to="/studio/approve" className="flex items-center gap-2 text-gray-400 hover:text-black mb-4 text-[10px] font-black uppercase tracking-widest transition-all">
            <ArrowLeft size={14} /> Back to Queue
          </Link>
          <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{product.name}</h1>
          <div className="flex items-center gap-3 mt-3">
             <span className="bg-gray-900 text-white px-4 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">{product.category}</span>
             <span className="text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] italic">Active Variant: {selectedColor}</span>
          </div>
        </div>

        <div className="flex bg-white p-2 rounded-[24px] border border-gray-100 shadow-sm gap-2">
          {product.colors?.map(c => (
            <button key={c} onClick={() => setSelectedColor(c)} className={`px-7 py-3 rounded-xl text-[11px] font-black uppercase transition-all ${selectedColor === c ? 'bg-blue-600 text-white shadow-xl' : 'text-gray-400 hover:bg-gray-50'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
        
        {/* LEFT: ASSET MATRIX */}
        <div className="lg:col-span-3 space-y-10">
          <div className="bg-white rounded-[64px] p-12 border border-gray-100 shadow-2xl overflow-hidden">
            <h3 className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-3 border-b pb-8 mb-12">
              <Camera size={28} className="text-blue-600" /> Digital Matrix Review
            </h3>

            {/* 📸 STRICT 8 SLOTS LOGIC (1-8 loop) */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((slot) => {
                const key = `${selectedColor}_photo_${slot}`;
                const url = product.assets?.[key]; 
                const status = product.photo_statuses?.[key];
                
                return (
                  <div key={slot} className={`relative aspect-[4/5] rounded-[48px] border-2 overflow-hidden transition-all duration-500 flex flex-col
                    ${status === 'APPROVED' ? 'border-emerald-500 bg-emerald-50/40' : status === 'REJECTED' ? 'border-rose-500 bg-rose-50/40' : 'border-gray-100 bg-gray-50'}`}>
                    
                    <div className="flex-1 p-3 relative flex items-center justify-center group">
                      {url ? (
                        <>
                          <img 
                            src={`http://localhost:8000${url}?t=${refreshKey}`} 
                            className="w-full h-full object-contain rounded-[36px]" 
                            alt={`variant-${slot}`} 
                          />
                          <div onClick={() => window.open(`http://localhost:8000${url}`, '_blank')} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all cursor-pointer rounded-[48px]">
                             <Eye className="text-white" size={32} />
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center opacity-10">
                           <Camera size={40} />
                           <span className="text-[8px] font-black uppercase mt-2 text-center">Empty Slot<br/>{slot}</span>
                        </div>
                      )}
                    </div>

                    {url && (
                      <div className="p-3 flex gap-2 bg-white border-t border-gray-50">
                        <button 
                          onClick={() => updateAssetStatus(key, 'REJECTED')}
                          className={`flex-1 py-3 rounded-2xl font-black text-[9px] uppercase transition-all
                            ${status === 'REJECTED' ? 'bg-rose-600 text-white shadow-lg' : 'bg-rose-50 text-rose-600 hover:bg-rose-100'}`}
                        >
                          FAIL
                        </button>
                        <button 
                          onClick={() => updateAssetStatus(key, 'APPROVED')}
                          className={`flex-1 py-3 rounded-2xl font-black text-[9px] uppercase transition-all
                            ${status === 'APPROVED' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                        >
                          PASS
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* 📹 REEL AUDIT */}
            <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 flex items-center gap-3">
              <Video className="text-blue-600" /> Motion Terminal Audit
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2].map((slot) => {
                const key = `${selectedColor}_video_${slot}`;
                const url = product.assets?.[key];
                const status = product.photo_statuses?.[key];
                return (
                  <div key={slot} className={`rounded-[48px] border-2 p-8 transition-all 
                    ${status === 'APPROVED' ? 'border-emerald-500 bg-emerald-50/30' : 'border-gray-50 bg-gray-50/20'}`}>
                    <div className="flex items-center justify-between mb-4">
                       <span className="text-[12px] font-black uppercase text-gray-400 italic">Reel Asset {slot}</span>
                       {url && (
                         <div className="flex gap-2">
                           <button onClick={() => updateAssetStatus(key, 'REJECTED')} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${status === 'REJECTED' ? 'bg-rose-600 text-white' : 'bg-rose-100 text-rose-600'}`}>Reject</button>
                           <button onClick={() => updateAssetStatus(key, 'APPROVED')} className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase transition-all ${status === 'APPROVED' ? 'bg-emerald-600 text-white' : 'bg-emerald-100 text-emerald-600'}`}>Pass</button>
                         </div>
                       )}
                    </div>
                    {url ? (
                      <video controls src={`http://localhost:8000${url}?t=${refreshKey}`} className="w-full h-64 bg-black rounded-[32px] object-contain shadow-2xl" />
                    ) : (
                      <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-100 rounded-[32px] text-gray-300 text-[10px] font-black uppercase italic text-center">No reel sync for this variant</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div className="lg:col-span-1 h-full flex flex-col gap-6 sticky top-8">
          <div className="bg-gray-900 rounded-[48px] p-8 text-white shadow-2xl relative overflow-hidden border border-gray-800">
             <ShieldCheck size={120} className="absolute -right-8 -bottom-8 opacity-10" />
             <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest italic mb-6 block">Authorization Progress</span>
             <div className="text-8xl font-black italic tracking-tighter mb-4">
               {Object.keys(product.photo_statuses || {}).filter(k => k.startsWith(selectedColor) && product.photo_statuses[k] === 'APPROVED').length}
               <span className="text-gray-600 text-4xl">/10</span>
             </div>
             <p className="text-[10px] font-bold text-gray-500 uppercase leading-relaxed italic">Verified frames for {selectedColor}</p>
          </div>

          <div className="bg-white rounded-[48px] border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[700px]">
            <div className="p-8 border-b border-gray-50 flex items-center gap-4 bg-white shrink-0">
              <MessageSquare className="text-blue-600" size={24} />
              <h3 className="text-sm font-black uppercase italic tracking-widest">QC Feedback Terminal</h3>
            </div>
            
            <div className="flex-1 p-8 overflow-y-auto bg-gray-50/40 space-y-6 custom-scrollbar">
              {allComments.filter(c => c.color === selectedColor).length > 0 ? (
                allComments.filter(c => c.color === selectedColor).map((msg, i) => (
                  <div key={i} className={`flex flex-col ${msg.role === 'REVIEWER' ? 'items-end' : 'items-start'}`}>
                    <div className={`max-w-[90%] p-5 rounded-[24px] text-[12px] font-bold uppercase shadow-sm border 
                      ${msg.role === 'REVIEWER' ? 'bg-blue-600 text-white border-blue-700' : 'bg-white text-gray-800 border-gray-100'}`}>
                      <p className="text-[8px] opacity-40 mb-2 font-black uppercase">{msg.role} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                      {msg.text}
                    </div>
                  </div>
                ))
              ) : (
                <div className="h-full flex flex-col items-center justify-center opacity-10 grayscale">
                   <MessageSquare size={60} className="mb-4"/>
                   <p className="text-[11px] font-black uppercase tracking-widest">Logs Standby</p>
                </div>
              )}
            </div>

            <div className="p-6 bg-white border-t border-gray-50 flex gap-3 shrink-0">
               <input value={comment} onChange={e => setComment(e.target.value)} onKeyDown={e => e.key === 'Enter' && postComment()} placeholder="QC Notes..." className="flex-1 bg-gray-50 rounded-[22px] px-7 py-5 text-[12px] font-black uppercase outline-none focus:ring-4 ring-blue-50 transition-all placeholder:text-gray-300" />
               <button onClick={postComment} className="bg-gray-900 text-white p-5 rounded-[22px] hover:bg-blue-600 transition-all active:scale-90 shadow-2xl shadow-blue-500/20"><Send size={24}/></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QCWorkflowTerminal;