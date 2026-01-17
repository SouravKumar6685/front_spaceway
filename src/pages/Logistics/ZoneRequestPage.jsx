import React, { useState, useEffect } from 'react';
import { Warehouse, Send, AlertCircle, MapPin, Loader2, MessageSquare, CheckCircle, Zap } from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const ZoneRequestPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msgInput, setMsgInput] = useState({});

  const loadData = async () => {
    try {
      const res = await api.get('/products');
      // Logic: Only show products where at least one node's green stock is 0
      const dryItems = res.data.filter(p => 
        Object.values(p.listing || {}).some(loc => loc.green === 0 || loc.green === "0")
      );
      setProducts(dryItems);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const sendAlert = async (pid, nodeName) => {
    if (!msgInput[pid]) return;
    try {
      await api.post(`/products/${pid}/messages`, {
        role: "ZONE",
        text: msgInput[pid],
        node: nodeName
      });
      toast.success("Protocol: Alert Dispatched");
      setMsgInput({ ...msgInput, [pid]: "" });
      loadData();
    } catch { toast.error("Transmission Fail"); }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] pb-24">
      <div className="mb-16 flex items-center justify-between">
        <div>
          <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4 leading-none">
            <Warehouse className="text-orange-500" size={56} /> Zone Requests
          </h1>
          <p className="text-gray-400 text-[11px] font-black uppercase tracking-[0.4em] mt-4 ml-2">Node Alert Terminal / HQ Feedback</p>
        </div>
        <div className="bg-gray-900 text-orange-500 px-8 py-4 rounded-[2rem] shadow-xl italic font-black text-xs uppercase tracking-widest">
           {products.length} Critical Alerts Active
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {products.length > 0 ? products.map(p => (
          <div key={p.id} className="bg-white border border-gray-100 rounded-[56px] p-10 shadow-2xl flex flex-col justify-between group hover:border-orange-500 transition-all duration-500 overflow-hidden relative">
            
            <Zap size={200} className="absolute -right-20 -top-20 text-gray-50 pointer-events-none" />

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-10">
                <div>
                  <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-none text-gray-900">{p.name}</h3>
                  <div className="flex items-center gap-3 mt-4">
                     <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-lg text-[9px] font-black uppercase italic border border-orange-200 font-mono">SKU: {p.id}</span>
                     <span className="text-gray-400 text-[9px] font-black uppercase tracking-widest italic">{p.category}</span>
                  </div>
                </div>
                <div className="bg-rose-50 text-rose-500 p-5 rounded-[32px] animate-pulse border border-rose-100 shadow-sm"><AlertCircle size={28}/></div>
              </div>

              {/* DRY NODES LIST */}
              <div className="space-y-3 mb-10">
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest ml-1 mb-3">Nodes Requesting Refill:</p>
                {Object.entries(p.listing || {}).filter(([_, d]) => d.green === 0 || d.green === "0").map(([name, d]) => (
                  <div key={name} className="flex items-center justify-between bg-gray-50 p-5 rounded-[2rem] border border-gray-100 group-hover:bg-white transition-all">
                    <div className="flex items-center gap-4">
                      <div className="bg-white p-3 rounded-2xl shadow-sm text-rose-500 border border-rose-100"><MapPin size={18} /></div>
                      <span className="text-[11px] font-black uppercase text-gray-800">{name} (NODE: {d.zone})</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="h-2 w-2 rounded-full bg-rose-500 animate-ping"></div>
                       <span className="text-[9px] font-black text-rose-600 uppercase">DEPLETED</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* CHAT PULSE (Scrollable history) */}
              <div className="bg-gray-50/50 rounded-[2.5rem] p-6 mb-8 max-h-60 overflow-y-auto space-y-4 border border-gray-50 custom-scrollbar">
                {p.messages?.length > 0 ? p.messages.map((m, i) => (
                  <div key={i} className={`flex flex-col ${m.role === 'ZONE' ? 'items-end' : 'items-start'}`}>
                    <p className={`text-[8px] font-black uppercase mb-1 tracking-widest ${m.role === 'ZONE' ? 'text-orange-500' : 'text-blue-500'}`}>
                       {m.role === 'ZONE' ? 'Your Alert' : 'Response from HQ'}
                    </p>
                    <p className={`text-xs font-bold px-4 py-3 rounded-2xl shadow-sm inline-block max-w-[85%] ${m.role === 'ZONE' ? 'bg-orange-500 text-white rounded-tr-none' : 'bg-gray-900 text-white rounded-tl-none'}`}>
                       {m.text}
                    </p>
                  </div>
                )) : (
                  <div className="py-10 text-center flex flex-col items-center opacity-30 grayscale scale-75">
                    <MessageSquare size={32} className="mb-2" />
                    <p className="text-[9px] font-black uppercase">No active communication</p>
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 flex gap-3 bg-gray-100 p-3 rounded-[2.5rem] border border-gray-200 focus-within:border-orange-400 focus-within:bg-white transition-all shadow-inner">
              <input 
                className="flex-1 bg-transparent px-6 py-2 text-xs font-bold outline-none placeholder:text-gray-400"
                placeholder="Escalate this node shortage..."
                value={msgInput[p.id] || ""}
                onChange={(e) => setMsgInput({...msgInput, [p.id]: e.target.value})}
                onKeyDown={(e) => e.key === 'Enter' && sendAlert(p.id, "MULTI-NODE")}
              />
              <button 
                onClick={() => sendAlert(p.id, "MULTI-NODE")} 
                className="bg-gray-900 text-white p-4 rounded-3xl hover:bg-orange-600 transition-all active:scale-90 shadow-xl"
              >
                <Send size={22}/>
              </button>
            </div>
          </div>
        )) : (
          <div className="col-span-full py-40 text-center flex flex-col items-center animate-in fade-in zoom-in duration-1000">
             <div className="bg-emerald-50 p-20 rounded-[100px] mb-12 border-4 border-emerald-100 shadow-inner group">
                <CheckCircle size={100} className="text-emerald-500 group-hover:scale-110 transition-transform" />
             </div>
             <p className="text-4xl font-black uppercase tracking-[0.5em] text-gray-200 italic">Inventory Optimized</p>
             <p className="text-[10px] font-bold text-gray-300 uppercase tracking-widest mt-6">Zero stockouts detected in live registry</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ZoneRequestPage;