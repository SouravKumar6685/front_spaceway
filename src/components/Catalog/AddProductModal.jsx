import React, { useState, useEffect } from 'react';
import { X, Sparkles, Loader2, Database, PlusSquare, ArrowLeft, ChevronRight, Hash } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const AddProductModal = ({ isOpen, onClose, onSuccess }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0); // 0 = Selection, 1 = Form
  const [selectionMode, setSelectionMode] = useState(""); // "existing" or "new"
  const [formData, setFormData] = useState({ category: '', name: '' });
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setFormData({ category: '', name: '' });
      fetchCategories();
    }
  }, [isOpen]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/presets');
      // "locations" aur general keys ko filter karke categories nikaali
      const cats = Object.keys(res.data).filter(k => k !== 'locations' && k !== 'GENERAL');
      setAllCategories(cats);
    } catch (err) { console.error(err); }
  };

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

      onSuccess();
      onClose();
      navigate(`/catalog/${res.data.id}`); // Same redirect logic
    } catch (err) {
      alert("Initialization Failed!");
    } finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md px-4">
      <div className="bg-white p-12 rounded-[56px] w-full max-w-xl relative animate-in zoom-in duration-300 shadow-2xl border border-gray-100">
        
        {/* Close Button */}
        <button onClick={onClose} className="absolute right-10 top-10 text-gray-300 hover:text-black transition-colors">
          <X size={28} />
        </button>

        {/* --- STEP 0: MODE SELECTION --- */}
        {step === 0 && (
          <div className="animate-in fade-in duration-500">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">Initialization Protocol</h2>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-3">Select entry method for new Product</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Option 1: Use Existing */}
              <div 
                onClick={() => handleModeSelect("existing")}
                className="group p-8 rounded-[40px] border-2 border-gray-100 hover:border-orange-500 hover:bg-orange-50/30 transition-all cursor-pointer flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <Database size={32} />
                </div>
                <h3 className="font-black uppercase text-sm text-gray-900">Use Existing</h3>
                <p className="text-[9px] text-gray-400 uppercase font-bold mt-2 leading-relaxed">Select from system defined categories</p>
              </div>

              {/* Option 2: Add New */}
              <div 
                onClick={() => handleModeSelect("new")}
                className="group p-8 rounded-[40px] border-2 border-gray-100 hover:border-orange-500 hover:bg-orange-50/30 transition-all cursor-pointer flex flex-col items-center text-center"
              >
                <div className="w-16 h-16 bg-orange-500 text-white rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <PlusSquare size={32} />
                </div>
                <h3 className="font-black uppercase text-sm text-gray-900">Add Category</h3>
                <p className="text-[9px] text-gray-400 uppercase font-bold mt-2 leading-relaxed">Define brand new product taxonomy</p>
              </div>
            </div>
          </div>
        )}

        {/* --- STEP 1: FORM INPUTS --- */}
        {step === 1 && (
          <div className="animate-in slide-in-from-right-4 duration-500">
            <button onClick={() => setStep(0)} className="flex items-center gap-2 text-[10px] font-black text-gray-400 uppercase hover:text-orange-500 transition-colors mb-8">
              <ArrowLeft size={14} /> Back to selection
            </button>

            <div className="mb-10">
              <h2 className="text-3xl font-black uppercase italic tracking-tighter text-gray-900 leading-none">
                {selectionMode === "new" ? "New Category SKU" : "Standard SKU Entry"}
              </h2>
              <p className="text-[10px] text-orange-500 font-bold uppercase tracking-widest mt-2">All data will be auto-capitalized</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Category Field */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 italic">01. Target Category</label>
                {selectionMode === "existing" ? (
                  <select 
                    required 
                    className="w-full bg-gray-50 p-5 rounded-3xl font-black outline-none border-2 border-transparent focus:border-orange-100 transition-all uppercase text-sm"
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
                    placeholder="ENTER CATEGORY NAME (e.g. WATCH)"
                    className="w-full bg-orange-50/50 p-5 rounded-3xl font-black outline-none border-2 border-orange-200 uppercase text-sm"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value.toUpperCase()})}
                  />
                )}
              </div>

              {/* Product Name Field (Hamesha manual type) */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4 italic">02. Product Title</label>
                <input 
                  required
                  placeholder="ENTER PRODUCT NAME (e.g. ROLEX GMT)"
                  className="w-full bg-gray-50 p-5 rounded-3xl font-black outline-none border-2 border-transparent focus:border-orange-100 transition-all uppercase text-sm"
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value.toUpperCase()})}
                />
              </div>

              <button 
                disabled={loading || !formData.name || !formData.category}
                className="w-full bg-gray-900 text-white py-6 rounded-full font-black uppercase flex items-center justify-center gap-3 hover:bg-orange-600 transition-all shadow-xl active:scale-95 disabled:opacity-20 mt-4"
              >
                {loading ? <Loader2 className="animate-spin" /> : <><Sparkles size={20} /> Initialize Product</>}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddProductModal;