import React, { useState } from 'react';
import { X, Sparkles, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import { useNavigate } from 'react-router-dom';

const AddProductModal = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({ category: '', name: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/products', formData);
      onSuccess(); // List refresh karne ke liye
      onClose();
      
      // 🚀 REDIRECTION: Naye product ki ID par bhej do
      navigate(`/catalog/${res.data.id}`); 
    } catch (err) { 
      alert("Entry failed!"); 
    } finally { setLoading(false); }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4">
      <div className="bg-white p-12 rounded-[48px] w-full max-w-md relative animate-in zoom-in duration-300 shadow-2xl">
        <button onClick={onClose} className="absolute right-8 top-8 text-gray-400 hover:text-black"><X /></button>
        <h2 className="text-3xl font-black uppercase italic mb-8 tracking-tighter">New Product</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <select 
            required className="w-full bg-gray-50 p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-orange-100"
            value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
          >
            <option value="">Select Category...</option>
            <option value="BELT">Belt</option>
            <option value="CHIKANKARI">Chikankari</option>
            <option value="WALLET">Wallet</option>
          </select>
          <input 
            required placeholder="Product Name (e.g. Classic Leather)" 
            className="w-full bg-gray-50 p-5 rounded-2xl font-bold outline-none border-2 border-transparent focus:border-orange-100"
            value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
          />
          <button className="w-full bg-gray-900 text-white py-6 rounded-3xl font-black uppercase flex items-center justify-center gap-3 hover:bg-orange-600 transition-all">
            {loading ? <Loader2 className="animate-spin" /> : <Sparkles size={18} />}
            Initialize Master Entry
          </button>
        </form>
      </div>
    </div>
  );
};
export default AddProductModal;