import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Save, Loader2, Calendar, Globe, 
  Building2, Zap, Barcode, CheckCircle2, ClipboardCheck, Tag, Sparkles,
  LayoutDashboard, Camera, Copy, Film, UserCircle, ExternalLink,
  ChevronRight, Check, Box, Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const ListingFormPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('data');
  const [selectedColor, setSelectedColor] = useState('');
  
  const [formData, setFormData] = useState({
    date: '',
    platform: [], 
    company: [],  
    subcategory: '',
    size: '',
    audience: '',
    material: '',
    pattern: '',
    style: '',
    occasion: '',
    season: '',
    functional_features: '',
    product_description: '',
    listed_by: ''
  });

  const platformOptions = ['Flipkart', 'Amazon', 'Myntra', 'Ajio', 'Nykaa', 'Amazon US', 'Etsy'];
  const companyOptions = ['Needleman', 'Spaceway', 'UrbanLeather'];

  // --- SKU Logic Helpers ---
  const getCurrentDate = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}-${d.toLocaleString('en-GB', { month: 'short' })}-${d.getFullYear()}`;
  };

  const getSkuDate = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}${d.toLocaleString('en-GB', { month: 'short' }).toUpperCase()}${String(d.getFullYear()).slice(-2)}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        const data = res.data;
        setProduct(data);
        
        if (data.colors?.length > 0) setSelectedColor(data.colors[0]);

        const listing = data.listing || {};
        setFormData({
          date: listing.date || getCurrentDate(),
          platform: typeof listing.platform === 'string' ? listing.platform.split(', ').filter(x => x) : [],
          company: typeof listing.company === 'string' ? listing.company.split(', ').filter(x => x) : [],
          subcategory: (listing.subcategory || data.category || '').toUpperCase(),
          size: (listing.size || '').toUpperCase(),
          audience: (listing.audience || '').toUpperCase(),
          material: (listing.material || '').toUpperCase(),
          pattern: (listing.pattern || '').toUpperCase(),
          style: (listing.style || '').toUpperCase(),
          occasion: (listing.occasion || '').toUpperCase(),
          season: (listing.season || '').toUpperCase(),
          functional_features: (listing.functional_features || '').toUpperCase(),
          product_description: listing.product_description || '',
          listed_by: listing.listed_by || (user?.name || '')
        });
      } catch (error) {
        toast.error("Failed to sync SKU data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, user]);

  // 🚀 Logic: Dynamic SKU Variant Generation
  const skuVariants = useMemo(() => {
    if (!product || !selectedColor || !formData.size || formData.platform.length === 0) return [];
    
    const initials = formData.listed_by ? formData.listed_by.split(' ').map(n => n[0]).join('').toUpperCase() : 'PM';
    const colorCode = selectedColor.slice(0, 3).toUpperCase();
    const dateCode = getSkuDate();
    const sizes = formData.size.split(',').map(s => s.trim().toUpperCase()).filter(s => s);
    
    let variants = [];
    formData.platform.forEach(plat => {
      const platCode = plat[0].toUpperCase();
      sizes.forEach(sz => {
        variants.push({
          sku: `${dateCode}_${platCode}${initials}_${colorCode}_${sz.replace(/\s+/g, '')}`,
          platform: plat,
          size: sz,
          color: selectedColor
        });
      });
    });
    return variants;
  }, [product, selectedColor, formData.size, formData.platform, formData.listed_by]);

  const handleToggle = (field, val) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(val) ? prev[field].filter(i => i !== val) : [...prev[field], val]
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const payload = {
        ...formData,
        platform: formData.platform.join(', '),
        company: formData.company.join(', ')
      };
      await api.put(`/products/${id}/logistics`, { locations: payload }); // Reusing logistics endpoint for listing data
      toast.success("Master Matrix Synchronized! ✅");
    } catch (err) {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-white"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-8 max-w-[1600px] mx-auto bg-[#FAFAFA] min-h-screen pb-32 font-sans">
      
      {/* --- TOP HEADER --- */}
      <div className="mb-10">
        <Link to="/listing/pipeline" className="flex items-center gap-2 text-gray-400 hover:text-gray-900 text-[10px] font-black uppercase tracking-widest mb-6 transition-all">
          <ArrowLeft size={14} /> Pipeline Overview
        </Link>
        
        <div className="bg-gray-900 rounded-[40px] p-10 text-white shadow-2xl flex justify-between items-center relative overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-5xl font-black uppercase italic tracking-tighter leading-none mb-2">{product.name}</h1>
            <div className="flex gap-3">
              <span className="bg-orange-500 text-white px-3 py-1 rounded-lg text-[10px] font-black uppercase italic">ID: {product.id}</span>
              <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest mt-1">{product.category} Production Unit</span>
            </div>
          </div>
          <div className="text-right relative z-10">
             <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Commercial MRP</p>
             <p className="text-4xl font-black text-emerald-400 leading-none">₹{product.price || '0.00'}</p>
          </div>
          <Zap className="absolute -right-10 -bottom-10 text-white/5" size={200} />
        </div>
      </div>

      {/* --- TABS --- */}
      <div className="flex gap-2 bg-white p-2 rounded-3xl border border-gray-100 shadow-sm mb-10 max-w-2xl mx-auto">
        {[
          { id: 'data', label: 'Data Matrix', icon: LayoutDashboard },
          { id: 'visual', label: 'Asset Inspector', icon: Camera },
          { id: 'sku', label: 'SKU Generator', icon: Barcode },
        ].map(tab => (
          <button 
            key={tab.id} 
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-3 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-gray-900 text-white shadow-xl scale-[1.02]' : 'text-gray-400 hover:bg-gray-50'}`}
          >
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {/* --- CONTENT AREA --- */}
      <div className="animate-in fade-in duration-500">
        
        {activeTab === 'data' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Platform Selector */}
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl">
                 <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest mb-6 flex items-center gap-2"><Globe size={16} className="text-blue-500"/> Target Platforms</h3>
                 <div className="flex flex-wrap gap-2">
                    {platformOptions.map(p => (
                      <button key={p} onClick={() => handleToggle('platform', p)} className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${formData.platform.includes(p) ? 'bg-blue-600 border-blue-600 text-white shadow-lg' : 'bg-gray-50 border-transparent text-gray-400 hover:border-gray-200'}`}>
                        {p} {formData.platform.includes(p) && <Check size={12} className="inline ml-1"/>}
                      </button>
                    ))}
                 </div>
              </div>

              {/* Company Selector */}
              <div className="bg-white p-8 rounded-[3rem] border border-gray-100 shadow-xl">
                 <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest mb-6 flex items-center gap-2"><Building2 size={16} className="text-emerald-500"/> Merchant Entity</h3>
                 <div className="flex flex-wrap gap-2">
                    {companyOptions.map(c => (
                      <button key={c} onClick={() => handleToggle('company', c)} className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase border-2 transition-all ${formData.company.includes(c) ? 'bg-emerald-600 border-emerald-600 text-white shadow-lg' : 'bg-gray-50 border-transparent text-gray-400 hover:border-gray-200'}`}>
                        {c} {formData.company.includes(c) && <Check size={12} className="inline ml-1"/>}
                      </button>
                    ))}
                 </div>
              </div>

              {/* Execution Meta */}
              <div className="bg-gray-900 p-8 rounded-[3rem] text-white shadow-2xl">
                 <h3 className="text-xs font-black uppercase text-gray-500 tracking-widest mb-6 flex items-center gap-2"><UserCircle size={16} className="text-orange-500"/> Session Identity</h3>
                 <div className="space-y-5">
                    <div>
                      <p className="text-[8px] font-black text-gray-500 uppercase mb-2">Sync Handled By</p>
                      <input className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs font-black text-orange-400 outline-none focus:border-orange-500" value={formData.listed_by} onChange={e => setFormData({...formData, listed_by: e.target.value})} />
                    </div>
                    <div>
                      <p className="text-[8px] font-black text-gray-500 uppercase mb-2">Distribution Date</p>
                      <p className="text-sm font-black italic">{formData.date}</p>
                    </div>
                 </div>
              </div>
            </div>

            {/* Attributes Matrix */}
            <div className="bg-white p-10 rounded-[4rem] border border-gray-100 shadow-2xl">
              <h3 className="text-xs font-black uppercase text-gray-400 tracking-widest mb-8">SKU Attribute Matrix (Content Logic)</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {['subcategory', 'size', 'material', 'style', 'pattern', 'occasion', 'season', 'audience', 'functional_features'].map(field => (
                  <div key={field} className="group">
                    <label className="text-[9px] font-black text-gray-400 uppercase ml-2 mb-2 block tracking-widest">{field.replace('_', ' ')}</label>
                    <input 
                      className="w-full bg-gray-50 border-2 border-transparent rounded-2xl px-5 py-4 text-xs font-black text-gray-800 uppercase focus:bg-white focus:border-orange-200 transition-all outline-none"
                      placeholder={`ENTER ${field.toUpperCase()}`}
                      value={formData[field]}
                      onChange={e => setFormData({...formData, [field]: e.target.value.toUpperCase()})}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'visual' && (
          <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-gray-100">
             <div className="flex items-center justify-between mb-10">
                <h3 className="text-2xl font-black uppercase italic tracking-tighter">Approved Asset Bank</h3>
                <div className="flex gap-2">
                  {product.colors?.map(c => (
                    <button key={c} onClick={() => setSelectedColor(c)} className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${selectedColor === c ? 'bg-orange-500 text-white shadow-lg' : 'bg-gray-100 text-gray-400'}`}>{c}</button>
                  ))}
                </div>
             </div>

             <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
                {[1,2,3,4,5,6,7,8].map(idx => {
                  const key = `${selectedColor}_photo_${idx}`;
                  const url = product.assets?.[key];
                  return (
                    <div key={idx} className="aspect-[3/4] rounded-3xl bg-gray-50 border border-gray-100 overflow-hidden relative group">
                      {url ? <img src={`http://localhost:8000${url}`} className="w-full h-full object-cover" /> : <div className="h-full flex flex-col items-center justify-center opacity-20"><Camera size={32}/></div>}
                      <div className="absolute top-3 left-3 bg-black/50 text-white text-[8px] font-black px-2 py-1 rounded-md uppercase">Slot {idx}</div>
                    </div>
                  )
                })}
             </div>
          </div>
        )}

        {activeTab === 'sku' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-10 rounded-[4rem] shadow-2xl border border-gray-100">
               <h3 className="text-xl font-black uppercase italic tracking-tighter mb-8 flex items-center gap-3"><Zap className="text-orange-500"/> Generated Variant Logic</h3>
               <div className="space-y-4">
                  {skuVariants.length > 0 ? skuVariants.map((v, i) => (
                    <div key={i} className="flex items-center justify-between p-6 bg-gray-50 rounded-[2rem] border border-transparent hover:border-blue-200 hover:bg-blue-50/30 transition-all group">
                       <div className="flex items-center gap-6">
                          <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm font-black text-blue-600 text-[10px]">{v.platform[0]}</div>
                          <div>
                             <p className="text-[8px] font-black text-gray-400 uppercase tracking-widest">{v.platform} • Size {v.size}</p>
                             <p className="text-lg font-mono font-black text-gray-900 group-hover:text-blue-600 transition-colors">{v.sku}</p>
                          </div>
                       </div>
                       <button onClick={() => {navigator.clipboard.writeText(v.sku); toast.success("Copied to Clipboard!")}} className="p-4 bg-white rounded-2xl text-gray-400 hover:text-orange-600 hover:shadow-md transition-all active:scale-90"><Copy size={20}/></button>
                    </div>
                  )) : (
                    <div className="py-20 text-center text-gray-300 italic font-bold">Incomplete Data Matrix. Fill Platforms & Sizes to see SKUs.</div>
                  )}
               </div>
            </div>
          </div>
        )}
      </div>

      {/* --- FIXED SAVE BAR --- */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-4xl px-4 z-50">
        <div className="bg-gray-900/90 backdrop-blur-xl border border-white/10 p-4 rounded-[2.5rem] shadow-2xl flex items-center justify-between gap-8">
           <div className="hidden md:flex gap-8 pl-6">
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 font-black uppercase">Expert</span>
                <span className="text-xs font-black text-orange-400 uppercase italic">Deepti L.</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[8px] text-gray-500 font-black uppercase">Live Variants</span>
                <span className="text-xs font-black text-white">{skuVariants.length} Nodes</span>
              </div>
           </div>
           <button 
             onClick={handleSave} 
             disabled={saving || formData.platform.length === 0}
             className="flex-1 bg-orange-500 hover:bg-orange-600 disabled:opacity-30 text-white font-black py-5 rounded-[2rem] flex items-center justify-center gap-3 uppercase text-xs tracking-[0.2em] transition-all shadow-xl shadow-orange-500/20"
           >
             {saving ? <Loader2 className="animate-spin" size={18}/> : <><CheckCircle2 size={18}/> Push to Master Registry</>}
           </button>
        </div>
      </div>
    </div>
  );
};

export default ListingFormPage;