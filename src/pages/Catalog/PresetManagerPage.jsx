import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Plus, Trash2, ArrowLeft, CheckCircle, Loader2, 
  Palette, Ruler, Zap, Target, SunSnow, Sparkles, Tag, Type, Settings
} from 'lucide-react';
import api from '../../api/axios';

const PresetManagerPage = () => {
  const { categoryName } = useParams();
  const navigate = useNavigate();
  const [categoryData, setCategoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inputs, setInputs] = useState({});

  // 🚀 Yahan 'names' (Product Name) add kar diya hai
  const sections = [
    { id: 'names', label: 'Product Name / Titles', icon: Type }, 
    { id: 'sizes', label: 'Size Matrix', icon: Ruler },
    { id: 'colors', label: 'Color Palette', icon: Palette },
    { id: 'style', label: 'Style / Fit', icon: Tag },
    { id: 'pattern', label: 'Pattern Type', icon: Sparkles },
    { id: 'audience', label: 'Target Audience', icon: Target },
    { id: 'occasion', label: 'Occasion', icon: Zap },
    { id: 'season', label: 'Seasonality', icon: SunSnow },
    { id: 'features', label: 'Key Features', icon: CheckCircle },
    { id: 'functions', label: 'Technical Functions', icon: Settings }
  ];

  const fetchCategoryDetails = async () => {
    try {
      const res = await api.get('/presets');
      // Backend se specific category ka data uthana
      const data = res.data[categoryName.toUpperCase()] || {};
      setCategoryData(data);
    } catch (err) {
      console.error("Error loading presets", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategoryDetails(); }, [categoryName]);

  const handleAddItem = async (field) => {
    const value = inputs[field];
    if (!value?.trim()) return;

    try {
      // Backend POST call
      await api.post(`/presets/${categoryName}/${field}`, { value: value.toUpperCase() });
      setInputs({ ...inputs, [field]: "" });
      fetchCategoryDetails();
    } catch (err) { 
      alert("Add failed! Backend check karo bhai."); 
    }
  };

  const handleDeleteItem = async (field, value) => {
    try {
      await api.delete(`/presets/${categoryName}/${field}/${value}`);
      fetchCategoryDetails();
    } catch (err) { 
      alert("Delete failed!"); 
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-orange-500" size={40} />
    </div>
  );

  return (
    <div className="p-10 max-w-7xl mx-auto min-h-screen">
      {/* NAVIGATION */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-400 hover:text-black mb-8 font-black text-[10px] uppercase tracking-widest transition-all">
        <ArrowLeft size={16} /> Back to Hierarchy
      </button>

      {/* HEADER */}
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-5xl font-black text-gray-900 uppercase italic tracking-tighter">
            {categoryName} <span className="text-orange-500">Master Config</span>
          </h1>
          <p className="text-gray-400 text-xs font-bold uppercase tracking-[0.2em] mt-2">
            Define standardized attributes for all {categoryName} products
          </p>
        </div>
      </div>

      {/* ATTRIBUTE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const items = categoryData[sec.id] || [];

          return (
            <div key={sec.id} className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-xl flex flex-col hover:border-orange-100 transition-all">
              <div className="flex items-center gap-3 mb-6 border-b border-gray-50 pb-4">
                <div className="p-2 bg-gray-50 rounded-lg text-orange-500">
                  <Icon size={18} />
                </div>
                <h3 className="text-[11px] font-black uppercase tracking-widest text-gray-600">{sec.label}</h3>
              </div>

              {/* Items List */}
              <div className="flex flex-wrap gap-2 mb-8 min-h-[120px] content-start">
                {items.length > 0 ? items.map(item => (
                  <div key={item} className="bg-gray-50 border border-gray-100 px-3 py-1.5 rounded-xl flex items-center gap-2 group transition-all hover:bg-gray-900 hover:text-white">
                    <span className="text-[10px] font-black uppercase">{item}</span>
                    <button 
                      onClick={() => handleDeleteItem(sec.id, item)}
                      className="text-gray-300 group-hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                )) : (
                  <p className="text-[10px] text-gray-300 italic uppercase font-bold">No {sec.id} presets</p>
                )}
              </div>

              {/* Add Input */}
              <div className="mt-auto flex gap-2">
                <input 
                  value={inputs[sec.id] || ""}
                  onChange={(e) => setInputs({ ...inputs, [sec.id]: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddItem(sec.id)}
                  placeholder={`Add ${sec.id}...`}
                  className="flex-1 bg-gray-50 rounded-2xl px-4 py-3 text-[11px] font-bold outline-none focus:ring-2 focus:ring-orange-100 uppercase"
                />
                <button 
                  onClick={() => handleAddItem(sec.id)}
                  className="bg-gray-900 text-white p-3 rounded-2xl hover:bg-orange-600 transition-all active:scale-95"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PresetManagerPage;