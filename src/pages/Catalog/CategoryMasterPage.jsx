import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Tag, Loader2, X, Sparkles, ChevronRight, CheckCircle2, LayoutGrid } from 'lucide-react';
import api from '../../api/axios'; // Axios instance use karein

const CategoryMasterPage = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCat, setNewCat] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/presets'); // Endpoint simplified
      setCategories(Object.keys(res.data) || []); 
    } catch (err) { 
      console.error("Fetch failed", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    setIsAdding(true);
    try {
      // Backend should handle POST /api/presets/{name}
      await api.post(`/presets/${newCat.trim().toUpperCase()}`, { item: "INITIAL_SETUP" });
      const addedCat = newCat.trim().toUpperCase();
      setNewCat('');
      setShowModal(false);
      fetchCategories();
      if(window.confirm(`Category "${addedCat}" create ho gayi! Presets fill karein?`)) {
          navigate(`/catalog/categories/${addedCat}`);
      }
    } catch (err) { 
        alert("Bhai, category create nahi ho payi. Backend check karo.");
    } finally { setIsAdding(false); }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-[#D97706] mb-4" size={48} />
      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Loading Master Categories...</p>
    </div>
  );

  return (
    <div className="p-10 max-w-7xl mx-auto min-h-screen">
      <div className="mb-16 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tighter uppercase italic flex items-center gap-4">
            <LayoutGrid className="text-[#D97706]" size={40} /> Category Master
          </h1>
          <p className="text-gray-400 mt-2 text-sm font-bold uppercase tracking-[0.2em]">Operational Taxonomy Manager</p>
        </div>
        <button onClick={() => setShowModal(true)} className="bg-gray-900 text-white px-8 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest flex items-center gap-3 hover:bg-[#D97706] transition-all">
          <Plus size={16} strokeWidth={3} /> Create New Category
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map((cat) => (
          <div key={cat} className="bg-white p-10 rounded-[48px] border border-gray-100 shadow-sm hover:shadow-2xl transition-all group relative overflow-hidden">
            <Tag className="text-gray-50 absolute -right-4 -top-4" size={120} />
            <div className="relative z-10">
              <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400 mb-6 group-hover:bg-orange-50 group-hover:text-[#D97706]">
                <Tag size={24} />
              </div>
              <h3 className="text-2xl font-black text-gray-800 uppercase mb-10">{cat}</h3>
              <button onClick={() => navigate(`/catalog/categories/${cat}`)} className="w-full py-4 bg-gray-50 text-gray-400 group-hover:bg-gray-900 group-hover:text-white rounded-2xl text-[10px] font-black uppercase flex items-center justify-center gap-2 transition-all">
                Manage Presets <ChevronRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL (Same as your code) */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={() => setShowModal(false)}></div>
          <div className="bg-white w-full max-w-md rounded-[40px] p-12 relative animate-in zoom-in duration-300">
            <button onClick={() => setShowModal(false)} className="absolute right-8 top-8 text-gray-300"><X size={28} /></button>
            <form onSubmit={handleAddCategory} className="space-y-8">
              <input autoFocus value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="CATEGORY LABEL..." className="w-full border-b-2 border-gray-100 py-4 font-black text-xl outline-none focus:border-[#D97706] uppercase" />
              <button disabled={isAdding || !newCat.trim()} className="w-full bg-gray-900 text-white py-6 rounded-3xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3">
                {isAdding ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle2 size={18} />} Confirm and Create
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryMasterPage;