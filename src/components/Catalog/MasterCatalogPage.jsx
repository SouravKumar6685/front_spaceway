import React, { useState, useEffect } from 'react';
import { Plus, Search, RefreshCw, PackageSearch, Loader2 } from 'lucide-react';
import api from '../../api/axios';
import ProductTable from './ProductTable';
import AddProductModal from './AddProductModal';

const MasterCatalogPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products');
      setProducts(res.data);
    } catch (err) {
      console.error("Catalog Sync Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleDelete = async (id) => {
    if (!confirm("Bhai, pakka is entry ko master se delete karna hai?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchProducts();
    } catch (err) {
      alert("Delete failed!");
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-8 min-h-screen bg-gray-50/50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter">Product Catalog</h1>
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1 italic">Add Product</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search SKU..." 
              className="pl-12 pr-6 py-3.5 bg-white border border-gray-100 rounded-2xl text-sm font-bold outline-none focus:ring-2 ring-orange-100 w-64 shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button onClick={fetchProducts} className="p-3.5 bg-white border border-gray-100 rounded-2xl text-gray-400 hover:text-orange-500 transition-all"><RefreshCw size={20} /></button>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 bg-gray-900 text-white px-6 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition-all shadow-lg shadow-gray-200">
            <Plus size={18} /> Add Entry
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-gray-100 shadow-xl overflow-hidden min-h-[400px]">
        {loading ? (
          <div className="p-20 flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-orange-500" size={40} />
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Syncing Catalog...</span>
          </div>
        ) : filteredProducts.length > 0 ? (
          <ProductTable products={filteredProducts} onDelete={handleDelete} />
        ) : (
          <div className="p-20 text-center flex flex-col items-center gap-4">
            <PackageSearch size={48} className="text-gray-200" />
            <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">No products found</p>
          </div>
        )}
      </div>

      <AddProductModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={fetchProducts} />
    </div>
  );
};

export default MasterCatalogPage;