import React, { useState, useEffect, useMemo } from 'react';
import { 
  MapPin, Database, Search, Loader2, Save, 
  ChevronRight, ArrowLeft, Zap, Box, Activity, CheckCircle2 
} from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const ZoneUpdatePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [saving, setSaving] = useState(false);

  // Stock update ke liye local state
  const [localZoneData, setLocalZoneData] = useState({});

  const loadData = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) { toast.error("Registry Sync Failed"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Jab product select ho, uska listing data load karo
  const handleSelectProduct = (p) => {
    setSelectedProduct(p);
    setLocalZoneData(p.listing || {});
  };

  const updateNode = (location, field, value) => {
    setLocalZoneData(prev => ({
      ...prev,
      [location]: { ...prev[location], [field]: parseInt(value) || 0 }
    }));
  };

  const handleSync = async () => {
    setSaving(true);
    try {
      await api.put(`/products/${selectedProduct.id}/logistics`, { locations: localZoneData });
      toast.success("Zone Nodes Synchronized! ✅");
      loadData();
    } catch { toast.error("Sync Failed"); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] font-sans pb-32">
      
      {/* HEADER */}
      <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4 leading-none">
            <MapPin className="text-orange-500" size={56} /> Zone Update
          </h1>
          <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-4 ml-2">
            Warehouse Node Stock Calibration Terminal
          </p>
        </div>

        {!selectedProduct && (
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" size={18} />
            <input 
              type="text" 
              placeholder="Search SKU Node..." 
              className="pl-12 pr-6 py-4 bg-white border border-gray-100 rounded-2xl text-xs font-bold outline-none focus:ring-4 focus:ring-orange-50 w-80 shadow-sm transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}
      </div>

      {!selectedProduct ? (
        /* --- LIST VIEW --- */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 animate-in fade-in duration-500">
          {filteredProducts.map(p => (
            <div 
              key={p.id} 
              onClick={() => handleSelectProduct(p)}
              className="group bg-white border border-gray-100 p-8 rounded-[40px] shadow-sm hover:shadow-2xl hover:border-orange-500 transition-all cursor-pointer relative overflow-hidden"
            >
              <div className="relative z-10">
                <div className="flex justify-between items-start mb-6">
                   <span className="bg-gray-900 text-orange-500 px-3 py-1 rounded-lg text-[9px] font-black uppercase italic tracking-widest font-mono">SKU: {p.id}</span>
                   <div className="p-3 bg-gray-50 rounded-2xl text-gray-300 group-hover:text-orange-500 transition-colors"><ChevronRight size={20}/></div>
                </div>
                <h3 className="text-2xl font-black uppercase italic tracking-tighter text-gray-900 mb-2">{p.name}</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{p.category} Unit</p>
              </div>
              <Zap className="absolute -right-10 -bottom-10 text-gray-50 group-hover:text-orange-50/50 transition-colors" size={150} />
            </div>
          ))}
        </div>
      ) : (
        /* --- CALIBRATION VIEW --- */
        <div className="animate-in slide-in-from-right-10 duration-700">
          <button 
            onClick={() => setSelectedProduct(null)}
            className="flex items-center gap-2 text-gray-400 hover:text-gray-900 text-[10px] font-black uppercase tracking-widest mb-8 transition-all"
          >
            <ArrowLeft size={14} /> Back to Registry
          </button>

          <div className="bg-gray-900 rounded-[48px] p-10 text-white shadow-2xl flex justify-between items-center mb-10 border border-gray-800">
             <div>
                <h2 className="text-5xl font-black uppercase italic tracking-tighter leading-none mb-3">{selectedProduct.name}</h2>
                <p className="text-orange-500 font-black text-xs uppercase tracking-[0.2em]">Node Calibration: Active Session</p>
             </div>
             <div className="text-right">
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">SKU Identity</p>
                <p className="text-2xl font-mono font-black text-white">{selectedProduct.id}</p>
             </div>
          </div>

          {/* STOCK GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
             {Object.entries(localZoneData).map(([locName, data]) => (
               <div key={locName} className="bg-white border border-gray-100 p-8 rounded-[40px] shadow-xl hover:shadow-2xl transition-all">
                  <div className="flex items-center gap-4 mb-8">
                     <div className="p-4 bg-orange-50 text-orange-600 rounded-3xl"><Box size={24}/></div>
                     <div>
                        <h4 className="text-xl font-black uppercase italic tracking-tighter">{locName}</h4>
                        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Zone: {data.zone || 'Global'}</p>
                     </div>
                  </div>

                  <div className="space-y-6">
                     {['green', 'orange', 'red'].map(color => (
                       <div key={color} className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                             <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)] ${color === 'green' ? 'bg-emerald-500' : color === 'orange' ? 'bg-orange-500' : 'bg-rose-500'}`}></div>
                             <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">{color} Nodes</span>
                          </div>
                          <input 
                            type="number"
                            className="w-24 bg-gray-50 border-2 border-transparent focus:border-orange-200 rounded-xl px-4 py-2 text-center font-black text-gray-900 outline-none transition-all"
                            value={data[color]}
                            onChange={(e) => updateNode(locName, color, e.target.value)}
                          />
                       </div>
                     ))}
                  </div>
               </div>
             ))}
          </div>

          {/* FLOATING ACTION BAR */}
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-2xl px-4 z-50">
             <div className="bg-gray-900/90 backdrop-blur-xl p-4 rounded-[2.5rem] shadow-2xl border border-white/10 flex items-center justify-between gap-6">
                <div className="pl-6">
                   <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest">Target SKU</p>
                   <p className="text-xs font-black text-orange-400 uppercase italic">{selectedProduct.id}</p>
                </div>
                <button 
                  onClick={handleSync}
                  disabled={saving}
                  className="flex-1 bg-white text-black hover:bg-orange-500 hover:text-white transition-all py-5 rounded-[2rem] font-black uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-3 shadow-xl active:scale-95 disabled:opacity-30"
                >
                  {saving ? <Loader2 className="animate-spin" size={16}/> : <><Activity size={16}/> Push Zone Updates</>}
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ZoneUpdatePage;