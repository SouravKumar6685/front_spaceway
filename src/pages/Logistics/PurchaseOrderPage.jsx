import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  ShoppingCart, MessageSquare, AlertTriangle, Send, 
  Loader2, Search, MapPin, Warehouse, CheckCircle, ExternalLink, ChevronRight
} from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const PurchaseOrderPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  const loadData = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat, products]);

  const orderRequiredList = useMemo(() => {
    return products.map(p => {
      const dryLocations = Object.entries(p.listing || {})
        .filter(([_, d]) => d.green === 0 || d.green === "0")
        .map(([name, d]) => ({ name, ...d }));
      return { ...p, dryLocations };
    }).filter(p => 
      p.dryLocations.length > 0 && 
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.id.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [products, searchTerm]);

  const sendReply = async () => {
    if (!replyText || !activeChat) return;
    try {
      await api.post(`/products/${activeChat}/messages`, {
        role: "PURCHASE",
        text: replyText
      });
      setReplyText("");
      loadData();
      toast.success("Message Dispatched");
    } catch { toast.error("Fail"); }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/products/${id}/procurement`, { status });
      toast.success(`Node Updated`);
      loadData();
    } catch (err) { toast.error("Update failed!"); }
  };

  const currentChatObj = products.find(p => p.id === activeChat);

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] font-sans">
      
      {/* --- HEADER --- */}
      <div className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-5xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4 leading-none">
            <ShoppingCart className="text-orange-500" size={48} /> Purchase Hub
          </h1>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic ml-2">Inventory Refill & Procurement Protocol</p>
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
          <input 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-white border border-gray-100 pl-12 pr-6 py-3.5 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-orange-50 w-80 shadow-sm transition-all" 
            placeholder="Search Depleted SKUs..." 
          />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8 h-[calc(100vh-230px)]">
        
        {/* --- LEFT: CHAT INTERFACE (30% Width) --- */}
        <div className="col-span-4 xl:col-span-3">
          <div className="h-full bg-white rounded-[32px] border border-gray-100 shadow-xl overflow-hidden flex flex-col">
            <div className="p-6 border-b border-gray-50 bg-gray-900 text-white flex items-center justify-between">
              <div>
                <h3 className="text-[10px] font-black uppercase tracking-widest text-orange-500">Comm-Link</h3>
                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter mt-1">{activeChat ? `Ref: ${activeChat}` : 'Standby Mode'}</p>
              </div>
              <MessageSquare size={18} className="text-gray-500" />
            </div>
            
            <div className="flex-1 p-5 overflow-y-auto bg-gray-50/30 flex flex-col gap-3 custom-scrollbar">
               {!activeChat ? (
                 <div className="h-full flex flex-col items-center justify-center opacity-10 grayscale text-center">
                    <Warehouse size={48} className="mb-4" />
                    <p className="text-[9px] font-black uppercase leading-relaxed tracking-widest">Select SKU to initiate<br/>Logistics Protocol</p>
                 </div>
               ) : (
                 currentChatObj?.messages?.map((msg, idx) => (
                   <div key={idx} className={`max-w-[90%] p-3.5 rounded-2xl shadow-sm ${msg.role === 'ZONE' ? 'bg-orange-500 text-white rounded-tl-none self-start' : 'bg-gray-900 text-white rounded-tr-none self-end'}`}>
                      <p className="text-[7px] font-black uppercase opacity-60 mb-1 tracking-widest">{msg.role === 'ZONE' ? `Alert: ${msg.node}` : 'Procurement HQ'}</p>
                      <p className="text-[11px] font-bold leading-relaxed tracking-tight">{msg.text}</p>
                   </div>
                 ))
               )}
               <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-gray-50 flex gap-2">
              <input 
                placeholder="Reply to Zone..." 
                className="flex-1 bg-gray-100 rounded-xl px-4 py-3 text-[11px] font-bold outline-none focus:bg-white focus:ring-2 ring-orange-100 transition-all" 
                value={replyText} 
                onChange={(e) => setReplyText(e.target.value)} 
                onKeyDown={(e) => e.key === 'Enter' && sendReply()} 
              />
              <button onClick={sendReply} className="bg-gray-900 text-white p-3 rounded-xl hover:bg-orange-600 transition-all shadow-md"><Send size={16}/></button>
            </div>
          </div>
        </div>

        {/* --- RIGHT: PRODUCT GRID (70% Width) --- */}
        <div className="col-span-8 xl:col-span-9 bg-white rounded-[40px] border border-gray-100 shadow-2xl overflow-hidden flex flex-col">
          <div className="flex-1 overflow-y-auto p-8 grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6 content-start custom-scrollbar">
            {orderRequiredList.length > 0 ? (
              orderRequiredList.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => setActiveChat(p.id)}
                  className={`bg-white border-2 p-6 rounded-[32px] transition-all group relative flex flex-col cursor-pointer ${activeChat === p.id ? 'border-orange-500 shadow-2xl ring-4 ring-orange-500/5' : 'border-gray-50 shadow-md hover:border-orange-200 hover:shadow-xl'}`}
                >
                  {/* Card Header */}
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xl font-black text-gray-900 uppercase italic tracking-tighter leading-none group-hover:text-orange-600 transition-colors truncate">{p.name}</h4>
                      <p className="bg-gray-900 text-orange-500 px-2 py-1 rounded-lg text-[8px] font-black uppercase font-mono mt-2 inline-block shadow-sm">ID: {p.id}</p>
                    </div>
                    <div 
                      onClick={(e) => { e.stopPropagation(); navigate(`/catalog/${p.id}`); }}
                      className="p-2.5 bg-gray-50 text-gray-400 rounded-xl hover:bg-orange-500 hover:text-white transition-all ml-4"
                    >
                       <ExternalLink size={16} />
                    </div>
                  </div>

                  {/* Dry Nodes List (Compact Row) */}
                  <div className="mb-8">
                     <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest italic mb-3">Critical Dry Nodes:</p>
                     <div className="space-y-2">
                       {p.dryLocations.map((loc, idx) => (
                         <div key={idx} className="bg-gray-50 p-3 rounded-2xl flex items-center justify-between group-hover:bg-orange-50/50 transition-all border border-transparent group-hover:border-orange-100">
                            <div className="flex items-center gap-3">
                               <MapPin size={14} className="text-rose-500"/>
                               <div>
                                  <p className="text-[10px] font-black uppercase text-gray-800 leading-none">{loc.name}</p>
                                  <p className="text-[7px] font-bold text-gray-400 uppercase mt-1 italic">ZONE: {loc.zone}</p>
                               </div>
                            </div>
                            <span className="bg-rose-500 text-white px-2 py-1 rounded-lg text-[7px] font-black uppercase shadow-sm">Dry</span>
                         </div>
                       ))}
                     </div>
                  </div>

                  {/* Status & Actions (Compact Footer) */}
                  <div className="mt-auto pt-5 border-t border-gray-50 flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex-1">
                      <select 
                        value={p.procurement_status || "OUT OF STOCK"}
                        onChange={(e) => updateStatus(p.id, e.target.value)}
                        className={`w-full border-2 p-3.5 rounded-2xl text-[9px] font-black uppercase outline-none transition-all cursor-pointer shadow-sm
                        ${p.procurement_status === 'ORDERED' ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-gray-50 border-transparent focus:border-orange-300 text-gray-900'}`}
                      >
                        <option value="OUT OF STOCK">Status: Dried</option>
                        <option value="UNDER PROCESS">In Procurement</option>
                        <option value="ORDERED">Confirmed ✅</option>
                      </select>
                    </div>
                    <button 
                      onClick={() => updateStatus(p.id, "ORDERED")}
                      className={`p-3.5 rounded-xl transition-all shadow-lg active:scale-90
                      ${p.procurement_status === 'ORDERED' ? 'bg-emerald-500 text-white' : 'bg-gray-900 text-white hover:bg-emerald-600'}`}
                    >
                      {p.procurement_status === 'ORDERED' ? <CheckCircle size={18}/> : <ChevronRight size={18}/>}
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full h-full flex flex-col items-center justify-center py-20 text-center animate-in fade-in zoom-in duration-700">
                <div className="bg-emerald-50 p-12 rounded-[60px] mb-8 border-4 border-emerald-100 shadow-inner">
                   <CheckCircle className="text-emerald-500" size={100} />
                </div>
                <h3 className="text-5xl font-black uppercase italic tracking-tighter text-emerald-600 leading-none">Inventory Healthy</h3>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.6em] mt-6 italic opacity-60">All warehouse nodes optimized</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PurchaseOrderPage;