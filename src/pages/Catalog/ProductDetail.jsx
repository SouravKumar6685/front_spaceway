import React, { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Plus, Loader2, Palette, Ruler,
  CheckCircle2, Banknote, Warehouse,
  Trash2, Zap, ShieldCheck, MapPin, Globe, X
} from "lucide-react";
import api from "../../api/axios";
import { toast } from "react-hot-toast";

const ProductDetail = () => {
  const { id } = useParams();

  /* ---------------- STATES ---------------- */
  const [product, setProduct] = useState(null);
  const [price, setPrice] = useState(0);
  const [locationMaster, setLocationMaster] = useState({});
  const [allLogistics, setAllLogistics] = useState({}); // 🚀 Source of Truth for all nodes
  const [activeLoc, setActiveLoc] = useState("");
  const [stockLevels, setStockLevels] = useState({ green: 0, orange: 0, red: 0 });
  const [sizePresets, setSizePresets] = useState([]);
  const [customSize, setCustomSize] = useState("");
  const [newColor, setNewColor] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingPrice, setSavingPrice] = useState(false);
  const [savingLogistics, setSavingLogistics] = useState(false);

  const colorInputRef = useRef(null);

  /* ---------------- 🚀 SYNC LOGIC: FETCH LOCAL DATA ---------------- */
  // Jab bhi activeLoc badle, us specific location ka data UI mein bharo
  useEffect(() => {
    if (activeLoc && allLogistics[activeLoc]) {
      const locData = allLogistics[activeLoc];
      setStockLevels({
        green: locData.green || 0,
        orange: locData.orange || 0,
        red: locData.red || 0
      });
    } else {
      setStockLevels({ green: 0, orange: 0, red: 0 });
    }
  }, [activeLoc, allLogistics]);

  /* ---------------- FETCH MASTER DATA ---------------- */
  const fetchEverything = async () => {
    try {
      const [productRes, presetRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get("/presets")
      ]);

      const pData = productRes.data;
      const presets = presetRes.data || {};

      setProduct({ ...pData });
      setPrice(pData.price || 0);
      setAllLogistics(pData.listing || {}); // 🚀 Load all facility data
      
      const locs = presets.locations || {};
      setLocationMaster(locs);

      if (!activeLoc) {
        const defaultLoc = locs["FARIDABAD-WH"] ? "FARIDABAD-WH" : Object.keys(locs)[0] || "";
        setActiveLoc(defaultLoc);
      }

      const catPresets = presets[(pData.category || "GENERAL").toUpperCase()] || {};
      setSizePresets(catPresets.sizes || []);
    } catch (err) {
      console.error("❌ Fetch error:", err);
      toast.error("Data fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEverything(); }, [id]);

  /* ---------------- HANDLERS ---------------- */

  // Threshold Update (Green/Orange/Red)
  const handleThresholdChange = (field, value) => {
    const num = parseInt(value) || 0;
    // 1. Update visual state
    setStockLevels(prev => ({ ...prev, [field]: num }));
    
    // 2. 🚀 Update main logistics object immediately (Pre-sync)
    setAllLogistics(prev => ({
      ...prev,
      [activeLoc]: {
        ...(prev[activeLoc] || {}),
        [field]: num
      }
    }));
  };

  const handlePlacementUpdate = (field, value) => {
    const val = value.toUpperCase();
    setAllLogistics(prev => ({
      ...prev,
      [activeLoc]: {
        ...(prev[activeLoc] || {}),
        [field]: val,
        zone: locationMaster[activeLoc] || ""
      }
    }));
  };

  const handleUpdateLogistics = async () => {
    setSavingLogistics(true);
    try {
      // Send the entire logistics object to backend
      const res = await api.put(`/products/${id}/logistics`, { locations: allLogistics });
      setProduct({ ...res.data });
      setAllLogistics(res.data.listing || {});
      toast.success("Facility data synchronized!");
    } catch { 
      toast.error("Logistics sync failed"); 
    } finally { 
      setSavingLogistics(false); 
    }
  };

  // Price, Color, Size Handlers (Same as before)
  const handleUpdatePrice = async () => {
    setSavingPrice(true);
    try {
      const res = await api.put(`/products/${id}/price`, { price: Number(price) });
      setProduct({ ...res.data });
      toast.success("Price updated");
    } finally { setSavingPrice(false); }
  };

  const handleAddColor = async () => {
    const color = newColor.toUpperCase().trim();
    if (!color) return;
    setProduct(prev => ({ ...prev, colors: [...(prev.colors || []), color] }));
    setNewColor("");
    try {
      const res = await api.post(`/products/${id}/colors`, { color_name: color });
      setProduct({ ...res.data });
    } catch { fetchEverything(); }
  };

  const handleSizeAction = async (sizeName) => {
    const s = sizeName.toUpperCase().trim();
    if (!s) return;
    const updatedSizes = product.sizes?.includes(s) ? product.sizes.filter(x => x !== s) : [...(product.sizes || []), s];
    setProduct(prev => ({ ...prev, sizes: updatedSizes }));
    setCustomSize("");
    try {
      const res = await api.post(`/products/${id}/sizes`, { size_name: s });
      setProduct({ ...res.data });
    } catch { fetchEverything(); }
  };

  if (loading || !product) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-8 max-w-7xl mx-auto bg-[#FAFAFA] pb-20 font-sans">
      
      {/* HEADER */}
      <Link to="/catalog" className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2 mb-6 text-gray-400 hover:text-black transition-all">
        <ArrowLeft size={14} /> Back to Catalog
      </Link>

      <h1 className="text-6xl font-black mb-12 tracking-tighter uppercase italic text-gray-900 leading-none">
        {product.name} <span className="text-orange-500 text-2xl not-italic ml-2 opacity-50">/ {product.id}</span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* PRICE CARD */}
        <div className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-xl group">
          <div className="flex items-center gap-3 text-emerald-600 mb-8 italic"><Banknote size={20} /><h3 className="text-xs font-black uppercase tracking-widest">Purchasing Price</h3></div>
          <div className="flex items-baseline gap-1 mb-8">
             <span className="text-2xl font-black text-gray-300">₹</span>
             <input type="number" className="w-full bg-transparent text-5xl font-black outline-none border-b-4 border-gray-50 focus:border-emerald-500 transition-all pb-2" value={price} onChange={e => setPrice(e.target.value)} />
          </div>
          <button onClick={handleUpdatePrice} className="w-full bg-emerald-600 text-white py-5 rounded-3xl font-black uppercase text-[10px] active:scale-95 transition-all shadow-lg shadow-emerald-100">{savingPrice ? "Syncing..." : "Commit Price"}</button>
        </div>

        {/* COLORS CARD */}
        <div className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-xl flex flex-col min-h-[420px]">
          <div className="flex items-center gap-3 text-orange-600 mb-8 italic"><Palette size={20} /><h3 className="text-xs font-black uppercase tracking-widest">Colorways</h3></div>
          <div className="flex flex-wrap gap-2 mb-8 flex-1 content-start overflow-y-auto pr-2 custom-scrollbar">
            {product.colors?.map(c => (
              <span key={c} className="bg-gray-900 text-white px-4 py-2.5 rounded-2xl text-[10px] font-black uppercase flex items-center gap-2 group animate-in zoom-in">
                {c} <Trash2 size={12} className="text-gray-500 hover:text-red-400 cursor-pointer" />
              </span>
            ))}
          </div>
          <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100 focus-within:border-orange-200">
            <input ref={colorInputRef} value={newColor} onChange={e => setNewColor(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleAddColor()} className="flex-1 bg-transparent px-4 py-2 text-xs font-black uppercase outline-none" placeholder="Add Color..." />
            <button onClick={handleAddColor} className="bg-gray-900 text-white p-3 rounded-xl hover:bg-orange-600 active:scale-90 transition-all"><Plus size={18}/></button>
          </div>
        </div>

        {/* SIZES CARD */}
        <div className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-xl flex flex-col min-h-[420px]">
          <div className="flex items-center gap-3 text-blue-600 mb-8 italic"><Ruler size={20} /><h3 className="text-xs font-black uppercase tracking-widest">Size Matrix</h3></div>
          <div className="flex flex-wrap gap-2 mb-8 flex-1 content-start overflow-y-auto pr-2 custom-scrollbar">
            {sizePresets.map(s => {
              const active = product.sizes?.includes(s.toUpperCase());
              return (
                <button key={s} onClick={() => handleSizeAction(s)} className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${active ? 'bg-blue-600 border-blue-600 text-white shadow-lg scale-105' : 'border-gray-50 bg-gray-50/50 text-gray-400 hover:border-blue-200'}`}>{s}</button>
              );
            })}
            {product.sizes?.filter(s => !sizePresets.map(p => p.toUpperCase()).includes(s)).map(s => (
              <button key={s} onClick={() => handleSizeAction(s)} className="px-4 py-2.5 rounded-xl text-[10px] font-black uppercase border-2 bg-gray-900 border-gray-900 text-white shadow-md flex items-center gap-2 group animate-in zoom-in">{s} <X size={10} className="text-orange-500" /></button>
            ))}
          </div>
          <div className="flex gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100">
            <input value={customSize} onChange={e => setCustomSize(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSizeAction(customSize)} className="flex-1 bg-transparent px-4 py-2 text-xs font-black uppercase outline-none" placeholder="Custom size..." />
            <button onClick={() => handleSizeAction(customSize)} className="bg-blue-600 text-white p-3 rounded-xl hover:bg-black active:scale-90 transition-all"><Zap size={18}/></button>
          </div>
        </div>
      </div>

      {/* --- LOGISTICS SECTION: NODE-CENTRIC --- */}
      <div className="bg-white p-10 rounded-[56px] border border-gray-100 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12 border-b border-gray-50 pb-8">
          <div>
            <h3 className="text-3xl font-black uppercase italic tracking-tighter flex items-center gap-3 text-gray-900 leading-none"><Warehouse className="text-orange-500" size={32} /> Logistics Node</h3>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 italic">Facility-Specific Threshold Controls</p>
          </div>
          <button onClick={handleUpdateLogistics} className="bg-gray-900 hover:bg-orange-600 text-white px-10 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest active:scale-95 transition-all shadow-xl shadow-orange-500/10">
            {savingLogistics ? "Saving..." : "Commit Node Data"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-blue-600 uppercase ml-2 flex items-center gap-1"><Globe size={12}/> Facility</span>
            <select className="bg-gray-50 p-6 rounded-[28px] text-[12px] font-black uppercase outline-none border-2 border-transparent focus:border-blue-200 cursor-pointer shadow-inner transition-all" value={activeLoc} onChange={e => setActiveLoc(e.target.value)}>
              {Object.keys(locationMaster).map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-gray-400 uppercase ml-2">Logical Zone</span>
            <div className="bg-gray-100 p-6 rounded-[28px] text-[12px] font-black uppercase text-gray-400 border border-dashed border-gray-200 flex items-center gap-3"><MapPin size={16}/> {locationMaster[activeLoc] || '---'}</div>
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-orange-500 uppercase ml-2">Local Rack</span>
            <input className="bg-white p-6 rounded-[28px] text-[12px] font-black uppercase outline-none border-2 border-transparent focus:border-orange-200 shadow-sm" placeholder="R-00" value={allLogistics[activeLoc]?.rack || ""} onChange={e => handlePlacementUpdate("rack", e.target.value)} />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-[10px] font-black text-orange-500 uppercase ml-2">Local Bin</span>
            <input className="bg-white p-6 rounded-[28px] text-[12px] font-black uppercase outline-none border-2 border-transparent focus:border-orange-200 shadow-sm" placeholder="B-00" value={allLogistics[activeLoc]?.bin || ""} onChange={e => handlePlacementUpdate("bin", e.target.value)} />
          </div>
        </div>

        {/* 🚀 DYNAMIC THRESHOLD GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-gray-100">
          {["green", "orange", "red"].map(k => (
            <div key={k} className={`p-10 rounded-[44px] ${k === 'green' ? 'bg-emerald-50/50' : k === 'orange' ? 'bg-orange-50/50' : 'bg-rose-50/50'} border-2 border-transparent hover:border-gray-200 transition-all group relative`}>
               <div className="flex items-center gap-3 mb-6">
                  {k === 'green' ? <ShieldCheck className="text-emerald-500" size={24}/> : k === 'orange' ? <Zap className="text-orange-500" size={24}/> : <Trash2 className="text-rose-500" size={24}/>}
                  <span className={`text-[10px] font-black uppercase tracking-widest ${k === 'green' ? 'text-emerald-600' : k === 'orange' ? 'text-orange-600' : 'text-rose-600'}`}>{k} Stock</span>
               </div>
               <input 
                 type="number" 
                 value={stockLevels[k]} 
                 onChange={e => handleThresholdChange(k, e.target.value)} 
                 className="bg-transparent w-full text-7xl font-black outline-none group-hover:text-black transition-colors tracking-tighter" 
               />
               <p className="text-[9px] font-bold text-gray-400 uppercase mt-4 italic">Units for {activeLoc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;