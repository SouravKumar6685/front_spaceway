import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  UploadCloud, Loader2, X, MessageSquare, Send, Camera, 
  ArrowLeft, Video, CheckCircle, XCircle, Eye, Package 
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';

const PhotoWorkflowPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(""); 
  const [refreshKey, setRefreshKey] = useState(Date.now());
  const [isUploading, setIsUploading] = useState(false);
  const [comment, setComment] = useState("");
  const [isPostingComment, setIsPostingComment] = useState(false);
  const [allComments, setAllComments] = useState([]);

  // 🚀 Logic: Syncing Product and Chat Terminal
  const fetchProductData = useCallback(async (showLoader = false) => {
    if (showLoader) setLoading(true);
    try {
      const [prodRes, commRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/products/${id}/comments`)
      ]);
      
      setProduct(prodRes.data);
      setAllComments(prodRes.data.comments || commRes.data || []);
      
      // Select first color by default
      if (prodRes.data.colors?.length > 0 && !selectedColor) {
        setSelectedColor(prodRes.data.colors[0]);
      }
    } catch (err) { 
      toast.error("Session Sync Failed");
      navigate('/studio/capture');
    } finally {
      if (showLoader) setLoading(false);
    }
  }, [id, selectedColor, navigate]);

  useEffect(() => {
    fetchProductData(true);
    const interval = setInterval(() => fetchProductData(false), 5000); // Background sync
    return () => clearInterval(interval);
  }, [fetchProductData]);

  // 🚀 Slot-Based Upload (Handles Replacement)
  const handleFileUpload = async (slotIndex, type, file) => {
    if (!file || !selectedColor) return;

    const assetKey = `${selectedColor}_${type}_${slotIndex}`;
    
    // Check if slot is already approved
    if (product?.photo_statuses?.[assetKey] === 'APPROVED') {
      toast.error('Bhai, approved frame lock hai! Reupload nahi ho sakta.');
      return;
    }
    
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('color', selectedColor);
    formData.append('asset_type', type);

    try {
      const res = await api.post(`/products/${id}/assets/${slotIndex}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      setProduct(res.data);
      setRefreshKey(Date.now()); // 🔥 Cache-buster: browser ko force karega nayi image dikhane ke liye
      toast.success(`${type.toUpperCase()} Slot ${slotIndex} Synchronized!`);
    } catch (error) { 
      toast.error('Sync Failed');
    } finally { 
      setIsUploading(false); 
    }
  };

  const postComment = async () => {
    if (!comment.trim() || isPostingComment) return;
    setIsPostingComment(true);
    try {
      const res = await api.post(`/products/${id}/comments`, { 
        text: comment, role: 'PHOTOGRAPHER', color: selectedColor 
      });
      setAllComments(prev => [...prev, res.data]);
      setComment("");
    } catch { toast.error('Chat Failed'); } 
    finally { setIsPostingComment(false); }
  };

  if (loading || !product || !selectedColor) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-orange-500" size={56} />
    </div>
  );

  const filteredComments = allComments
    .filter(c => c.color === selectedColor)
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  return (
    <div className="p-8 max-w-[1600px] mx-auto bg-[#FAFAFA] min-h-screen pb-20">
      
      {/* --- HEADER --- */}
      <div className="mb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <Link to={`/studio/dashboard/${id}`} className="flex items-center gap-2 text-gray-400 hover:text-black mb-4 text-[10px] font-black uppercase tracking-widest transition-all">
            <ArrowLeft size={16} /> Studio Dashboard
          </Link>
          <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">{product.name}</h1>
          <div className="flex items-center gap-3 mt-4">
             <span className="bg-gray-900 text-white px-5 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-tighter">SKU: {product.id}</span>
             <span className="text-orange-500 text-[11px] font-black uppercase tracking-widest italic">Active Variant: {selectedColor}</span>
          </div>
        </div>

        {/* Color Switcher */}
        <div className="flex bg-white p-2 rounded-[28px] border border-gray-100 shadow-sm gap-2">
          {product.colors?.map(c => (
            <button 
              key={c} 
              onClick={() => setSelectedColor(c)} 
              className={`px-7 py-3.5 rounded-2xl text-[11px] font-black uppercase transition-all 
                ${selectedColor === c ? 'bg-gray-900 text-white shadow-xl' : 'text-gray-400 hover:bg-gray-50'}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 items-start">
        
        {/* --- MAIN MATRIX (Strict Slot Mapping) --- */}
        <div className="lg:col-span-3 space-y-10">
          <div className="bg-white rounded-[64px] p-12 border border-gray-100 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between mb-12 border-b border-gray-50 pb-8">
               <h3 className="text-2xl font-black uppercase italic tracking-tighter flex items-center gap-4">
                 <Camera size={32} className="text-orange-500" /> Frame Matrix Terminal
               </h3>
               <div className="flex items-center gap-6 text-[10px] font-black uppercase tracking-widest text-gray-400">
                  <div className="flex items-center gap-2"><div className="w-3 h-3 bg-emerald-500 rounded-full" /> Approved</div>
                  <div className="flex items-center gap-2"><div className="w-3 h-3 bg-rose-500 rounded-full" /> Rejected</div>
               </div>
            </div>

            {/* 📸 8 Photo Slots: Only shows data for selectedColor */}
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-8 mb-16">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((slot) => {
                const assetKey = `${selectedColor}_photo_${slot}`;
                const url = product.assets?.[assetKey]; // 🚀 Explicit color lookup
                const status = product.photo_statuses?.[assetKey];
                
                return (
                  <label key={slot} className={`relative aspect-[4/5] group cursor-pointer ${status === 'APPROVED' ? 'pointer-events-none' : ''}`}>
                    <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(slot, 'photo', e.target.files[0])} />
                    <div className={`w-full h-full rounded-[48px] border-2 border-dashed overflow-hidden flex flex-col items-center justify-center transition-all duration-500
                      ${status === 'APPROVED' ? 'border-emerald-500 bg-emerald-50/40' : status === 'REJECTED' ? 'border-rose-500 bg-rose-50/40' : 'border-gray-100 bg-gray-50/50 hover:border-orange-500'}`}>
                      
                      {url ? (
                        <div className="w-full h-full relative p-3 flex items-center justify-center bg-white">
                          <img 
                            src={`http://localhost:8000${url}?t=${refreshKey}`} 
                            className="w-full h-full object-contain rounded-[36px]" 
                            alt={`slot-${slot}`} 
                          />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all rounded-[48px]">
                             <Eye className="text-white" size={40} />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-3 opacity-20 group-hover:opacity-100 transition-all text-gray-500">
                          <UploadCloud size={40} />
                          <span className="text-[10px] font-black uppercase tracking-tighter text-center">Capture Slot<br/>{slot}</span>
                        </div>
                      )}

                      {status && (
                        <div className={`absolute top-6 right-6 p-2.5 rounded-2xl shadow-xl z-10 ${status === 'APPROVED' ? 'bg-emerald-500' : 'bg-rose-500'} text-white`}>
                          {status === 'APPROVED' ? <CheckCircle size={18}/> : <XCircle size={18}/>}
                        </div>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>

            {/* Reel Section */}
            <h3 className="text-2xl font-black uppercase italic tracking-tighter mb-10 flex items-center gap-4">
              <Video className="text-orange-500" /> Motion Terminal Slots
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[1, 2].map((slot) => {
                const assetKey = `${selectedColor}_video_${slot}`;
                const url = product.assets?.[assetKey];
                const status = product.photo_statuses?.[assetKey];
                return (
                  <label key={slot} className={`relative h-40 bg-gray-50/50 border-2 border-dashed rounded-[48px] flex flex-col items-center justify-center cursor-pointer transition-all group ${status === 'APPROVED' ? 'border-emerald-500 bg-emerald-50/40 pointer-events-none' : 'border-gray-100 hover:border-orange-500'}`}>
                    <input type="file" className="hidden" accept="video/*" onChange={(e) => handleFileUpload(slot, 'video', e.target.files[0])} />
                    <div className="flex flex-col items-center gap-4 text-gray-300 group-hover:text-orange-500">
                      {status === 'APPROVED' ? <CheckCircle className="text-emerald-500" size={36} /> : <Video size={36} />}
                      <span className="text-[12px] font-black uppercase tracking-widest">{url ? `Motion Linked (Reel ${slot})` : `Sync Motion Slot ${slot}`}</span>
                    </div>
                    {url && (
                        <div className="mt-2 text-[8px] font-black uppercase text-blue-500 bg-blue-50 px-2 py-0.5 rounded">Asset Online</div>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* --- SIDEBAR: ANALYTICS & CHAT --- */}
        <div className="lg:col-span-1 h-full flex flex-col gap-8 sticky top-8">
          
          <div className="bg-gray-900 rounded-[48px] p-10 text-white shadow-2xl relative overflow-hidden border border-gray-800">
             <span className="text-[10px] font-black text-orange-400 uppercase tracking-widest italic block mb-6">Production Metrics</span>
             <div className="text-8xl font-black italic tracking-tighter mb-4">
               {Object.keys(product.assets || {}).filter(k => k.startsWith(selectedColor)).length}
               <span className="text-gray-600 text-4xl">/10</span>
             </div>
             <p className="text-[11px] font-bold text-gray-500 uppercase leading-relaxed italic">Synchronized verification for the current variant</p>
             <Package size={120} className="absolute -right-10 -bottom-10 opacity-10" />
          </div>

          <div className="bg-white rounded-[48px] border border-gray-100 shadow-xl overflow-hidden flex flex-col h-[700px]">
            <div className="p-8 border-b border-gray-50 flex items-center gap-4 bg-white shrink-0">
              <MessageSquare className="text-orange-500" size={24} />
              <h3 className="text-sm font-black uppercase italic tracking-widest">Studio Logs</h3>
            </div>
            
            <div className="flex-1 p-8 overflow-y-auto bg-gray-50/40 space-y-6 custom-scrollbar">
              {filteredComments.length > 0 ? filteredComments.map((msg, i) => (
                <div key={i} className={`flex flex-col ${msg.role === 'REVIEWER' ? 'items-start' : 'items-end'}`}>
                  <div className={`max-w-[90%] p-5 rounded-[24px] text-[12px] font-bold uppercase shadow-sm border 
                    ${msg.role === 'REVIEWER' ? 'bg-white border-gray-100 rounded-tl-none text-gray-800' : 'bg-gray-900 text-white border-gray-800 rounded-tr-none'}`}>
                    <p className="text-[8px] opacity-40 mb-2 font-black uppercase">{msg.role} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    {msg.text}
                  </div>
                </div>
              )) : (
                <div className="h-full flex flex-col items-center justify-center opacity-10 grayscale">
                   <MessageSquare size={80} className="mb-4"/>
                   <p className="text-[12px] font-black uppercase tracking-[0.4em]">Logs Standby</p>
                </div>
              )}
            </div>

            <div className="p-6 bg-white border-t border-gray-50 flex gap-3 shrink-0">
               <input 
                 value={comment} 
                 onChange={e => setComment(e.target.value)} 
                 onKeyDown={e => e.key === 'Enter' && postComment()}
                 placeholder="Message to QC Console..." 
                 className="flex-1 bg-gray-50 rounded-[22px] px-7 py-5 text-[12px] font-black uppercase outline-none focus:ring-4 ring-orange-50 transition-all" 
               />
               <button 
                 onClick={postComment} 
                 disabled={!comment.trim() || isPostingComment}
                 className="bg-gray-900 text-white p-5 rounded-[22px] hover:bg-orange-500 transition-all active:scale-90 shadow-2xl shadow-orange-500/20"
                >
                  <Send size={24}/>
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Syncing Indicator */}
      {isUploading && (
        <div className="fixed bottom-12 right-12 bg-gray-900 text-white px-12 py-6 rounded-full flex items-center gap-6 shadow-[0_30px_60px_rgba(0,0,0,0.4)] z-[100] border border-gray-700 animate-in slide-in-from-bottom-10">
           <Loader2 className="animate-spin text-orange-500" size={28} />
           <span className="text-sm font-black uppercase tracking-[0.3em] italic">Syncing Frame to Master...</span>
        </div>
      )}
    </div>
  );
};

export default PhotoWorkflowPage;