import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, ChevronRight, Loader2, Tag } from 'lucide-react';
import api from '../../api/axios'; // Axios instance use karein

const CategoryHierarchySheet = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Categories fetch karne ka logic
  const fetchCategories = async () => {
    try {
      const res = await api.get('/presets');
      setCategories(Object.keys(res.data) || []);
    } catch (err) {
      console.error("Hierarchy Load Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-[#D97706]" size={48} />
    </div>
  );

  return (
    <div className="p-10 max-w-7xl mx-auto min-h-screen">
      {/* PAGE HEADER */}
      <div className="mb-12">
        <h1 className="text-4xl font-black text-gray-900 flex items-center gap-4 tracking-tighter uppercase italic">
          <Layers className="text-[#D97706]" size={40} /> Master Hierarchy
        </h1>
        <p className="text-gray-400 mt-2 text-xs font-bold uppercase tracking-[0.2em]">
          System Taxonomy & Attribute Mapping
        </p>
      </div>

      {/* HIERARCHY TABLE */}
      <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl overflow-hidden">
        <table className="w-full border-collapse">
          <thead className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-10 py-6 text-left">Category Identity</th>
              <th className="px-10 py-6 text-left">Configuration Status</th>
              <th className="px-10 py-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {categories.length > 0 ? (
              categories.map((cat) => (
                <tr 
                  key={cat} 
                  // 🚀 PATH UPDATED: Ab ye /catalog/categories/:name par jayega
                  onClick={() => navigate(`/catalog/categories/${cat}`)} 
                  className="group hover:bg-orange-50/40 cursor-pointer transition-all"
                >
                  <td className="px-10 py-7 flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400 group-hover:bg-orange-100 group-hover:text-[#D97706] transition-colors">
                      <Tag size={18} />
                    </div>
                    <span className="font-black text-gray-800 uppercase tracking-tight text-lg">{cat}</span>
                  </td>
                  <td className="px-10 py-7">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span className="text-[10px] font-black text-emerald-600 uppercase">System Synced</span>
                    </div>
                  </td>
                  <td className="px-10 py-7 text-right">
                    <div className="inline-flex items-center gap-2 bg-gray-900 text-white px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase group-hover:bg-[#D97706] transition-all">
                      Edit Data <ChevronRight size={14} />
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="px-10 py-20 text-center text-gray-300 font-bold uppercase text-xs">
                  Bhai, abhi tak koi category create nahi hui.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CategoryHierarchySheet;