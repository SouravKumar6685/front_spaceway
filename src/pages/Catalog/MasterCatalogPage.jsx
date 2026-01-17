import React, { useState, useEffect } from 'react';
import { 
  Database, PlusSquare, ArrowLeft, Sparkles, 
  Loader2, Activity 
} from 'lucide-react'; // ⚡ Zap yahan se hata diya
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const MasterCatalogPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); 
  const [selectionMode, setSelectionMode] = useState(""); 
  const [formData, setFormData] = useState({ category: '', name: '' });
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get('/presets');
        const cats = Object.keys(res.data).filter(k => k !== 'locations' && k !== 'GENERAL');
        setAllCategories(cats);
      } catch (err) { console.error(err); }
    };
    fetchCategories();
  }, []);

  const handleModeSelect = (mode) => {
    setSelectionMode(mode);
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category || !formData.name) return;
    
    setLoading(true);
    try {
      const catUpper = formData.category.toUpperCase().trim();
      const nameUpper = formData.name.toUpperCase().trim();

      const res = await api.post('/products', {
        category: catUpper,
        name: nameUpper
      });

      toast.success("SKU Initialized Successfully!");
      navigate(`/catalog/${res.data.id}`);
    } catch (err) {
      toast.error("Initialization Failed!");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-[90vh] flex flex-col items-center justify-center p-6 bg-[#FAFAFA]">
      
      {/* 🛡️ NEEDLEMAN OS BRANDING OVERLAY */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 flex items-center gap-4 opacity-20 pointer-events-none">
        <div className="h-px w-20 bg-gray-900"></div>
        <span className="text-[10px] font-black uppercase tracking-[0.5em] text-gray-900 italic">Central Command</span>
        <div className="h-px w-20 bg-gray-900"></div>
      </div>

      {/* --- PROTOCOL CONTAINER --- */}
      <div className="bg-white p-16 rounded-[64px] w-full max-w-4xl shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] border border-gray-100 relative overflow-hidden transition-all duration-500">
        
        {step === 0 && (
          <div className="animate-in fade-in zoom-in duration-500">
            <div className="text-center mb-16">
              <h2 className="text-6xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">
                Initialization <span className="text-orange-500">Protocol</span>
              </h2>
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-[0.4em] mt-4">
                Select Entry Method for New Product
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div 
                onClick={() => handleModeSelect("existing")}
                className="group relative p-12 rounded-[48px] border-2 border-gray-100 hover:border-gray-900 hover:bg-gray-50/50 transition-all duration-500 cursor-pointer flex flex-col items-center text-center shadow-sm"
              >
                <div className="w-20 h-20 bg-gray-900 text-orange-500 rounded-[28px] flex items-center justify-center mb-6 shadow-2xl group-hover:scale-110 transition-transform">
                  <Database size={40} />
                </div>
                <h3 className="font-black uppercase italic text-xl text-gray-900 tracking-tighter">Use Existing</h3>
                <p className="text-[10px] text-gray-400 uppercase font-black mt-3 leading-relaxed tracking-widest">Select from system<br/>defined categories</p>
                <div className="absolute top-6 right-8 text-[8px] font-black text-gray-300 uppercase tracking-widest italic opacity-0 group-hover:opacity-100 transition-opacity">Method_01</div>
              </div>

              <div 
                onClick={() => handleModeSelect("new")}
                className="group relative p-12 rounded-[48px] border-2 border-gray-100 hover:border-orange-500 hover:bg-orange-50/30 transition-all duration-500 cursor-pointer flex flex-col items-center text-center shadow-sm"
              >
                <div className="w-20 h-20 bg-orange-500 text-white rounded-[28px] flex items-center justify-center mb-6 shadow-2xl group-hover:scale-110 transition-transform shadow-orange-100">
                  <PlusSquare size={40} />
                </div>
                <h3 className="font-black uppercase italic text-xl text-gray-900 tracking-tighter">Add Category</h3>
                <p className="text-[10px] text-gray-400 uppercase font-black mt-3 leading-relaxed tracking-widest">Define brand new<br/>product taxonomy</p>
                <div className="absolute top-6 right-8 text-[8px] font-black text-orange-200 uppercase tracking-widest italic opacity-0 group-hover:opacity-100 transition-opacity">Method_02</div>
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="animate-in slide-in-from-right-10 duration-700">
            <button 
              onClick={() => setStep(0)} 
              className="group flex items-center gap-3 text-[11px] font-black text-gray-400 uppercase hover:text-gray-900 transition-colors mb-12"
            >
              <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center group-hover:bg-gray-900 group-hover:text-white transition-all">
                <ArrowLeft size={16} />
              </div>
              Aborted? Back to Protocol
            </button>

            <div className="mb-12">
              <h2 className="text-5xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">
                {selectionMode === "new" ? "New Node SKU" : "Standard Entry"}
              </h2>
              <p className="text-[10px] text-orange-500 font-bold uppercase tracking-[0.3em] mt-3">
                System will auto-standardize all data to uppercase
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-6 italic">Target Taxonomy</label>
                {selectionMode === "existing" ? (
                  <select 
                    required 
                    className="w-full bg-gray-50 p-6 rounded-[32px] font-black outline-none border-2 border-transparent focus:border-orange-200 focus:bg-white transition-all uppercase text-lg"
                    value={formData.category} 
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="">Select Category...</option>
                    {allCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                ) : (
                  <input 
                    autoFocus
                    required
                    placeholder="ENTER NEW CATEGORY NAME..."
                    className="w-full bg-orange-50/50 p-6 rounded-[32px] font-black outline-none border-2 border-orange-200 focus:bg-white uppercase text-lg"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value.toUpperCase()})}
                  />
                )}
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-6 italic">Product Designation</label>
                <input 
                  required
                  placeholder="ENTER FULL PRODUCT NAME..."
                  className="w-full bg-gray-50 p-6 rounded-[32px] font-black outline-none border-2 border-transparent focus:border-orange-200 focus:bg-white transition-all uppercase text-lg"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value.toUpperCase()})}
                />
              </div>

              <button 
                disabled={loading || !formData.name || !formData.category}
                className="w-full bg-gray-900 text-white py-8 rounded-[36px] font-black uppercase flex items-center justify-center gap-4 hover:bg-orange-600 transition-all shadow-2xl active:scale-95 disabled:opacity-20 mt-6 tracking-[0.2em] text-sm italic"
              >
                {loading ? <Loader2 className="animate-spin" /> : <><Sparkles size={24} /> Initialize SKU Node</>}
              </button>
            </form>
          </div>
        )}

        {/* ⚡ Yahan wala Zap Watermark ab delete ho gaya hai */}
      </div>

      {/* --- SYSTEM LOGS FOOTER --- */}
      <div className="mt-20 flex items-center gap-16 opacity-30 pointer-events-none">
        <div className="flex items-center gap-3">
           {/* ⚡ Yahan se icon hata diya, sirf text rakha hai */}
           <span className="text-[9px] font-black uppercase tracking-widest">Supabase Linked</span>
        </div>
        <div className="flex items-center gap-3">
           <Activity size={14} className="text-emerald-500" />
           <span className="text-[9px] font-black uppercase tracking-widest">Protocol Stable</span>
        </div>
        <div className="flex items-center gap-3">
           <Database size={14} className="text-blue-500" />
           <span className="text-[9px] font-black uppercase tracking-widest">Registry Syncing...</span>
        </div>
      </div>
    </div>
  );
};

export default MasterCatalogPage;