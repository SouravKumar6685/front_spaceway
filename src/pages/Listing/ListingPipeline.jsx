import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  ListTodo, ChevronRight, Loader2, Sparkles, 
  CheckCircle2, FileCheck, FileX, AlertCircle, ShoppingBag
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext'; // 🚀 1. Auth Context import kiya

const ListingPipeline = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // 🚀 2. Logged-in user data nikala

  // 1. Fetch all products from Backend
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data;
    }
  });

  // LOGIC: Sirf wahi products dikhao jo Studio se APPROVED ho chuke hain
  const listingQueue = products?.filter(p => p.studio_status === "APPROVED") || [];

  // Helper function: Check if listing is already done
  const getListingMeta = (product) => {
    const l = product.listing || {};
    const isListed = l.platform && l.company && l.size;
    return {
      isListed,
      platform: l.platform || 'Not set',
      date: l.date || 'Pending'
    };
  };

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] bg-white">
        <Loader2 className="animate-spin text-[#D97706] mb-4" size={48} />
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Syncing Approved Assets...</span>
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto font-sans animate-in fade-in duration-700">
      
      {/* --- HEADER SECTION --- */}
      <div className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-5xl font-black text-gray-900 flex items-center gap-4 tracking-tighter uppercase italic leading-none">
            <ListTodo className="text-[#D97706]" size={48} /> Listing Pipeline
          </h1>
          {/* 🚀 3. Hardcoded name replace kiya dynamic name se */}
          <p className="text-gray-400 mt-3 uppercase text-[10px] font-black tracking-[0.4em] italic ml-14">
            Content Ingestion & SEO Matrix • Expert {user?.name || 'Staff'}
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-emerald-50 border-2 border-emerald-100 px-8 py-4 rounded-[2rem] shadow-sm text-right group hover:border-emerald-500 transition-all">
            <p className="text-[9px] font-black text-emerald-400 uppercase tracking-widest mb-1">Listed Items</p>
            <p className="text-3xl font-black text-emerald-600 leading-none">
              {listingQueue.filter(p => getListingMeta(p).isListed).length}
            </p>
          </div>
          
          <div className="bg-orange-50 border-2 border-orange-100 px-8 py-4 rounded-[2rem] shadow-sm text-right group hover:border-orange-500 transition-all">
            <p className="text-[9px] font-black text-orange-400 uppercase tracking-widest mb-1">Pending Sync</p>
            <p className="text-3xl font-black text-orange-600 leading-none">
              {listingQueue.filter(p => !getListingMeta(p).isListed).length}
            </p>
          </div>
        </div>
      </div>
      
      {/* --- PIPELINE TABLE --- */}
      {listingQueue.length > 0 ? (
        <div className="bg-white rounded-[3rem] shadow-2xl border border-gray-100 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-900 text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">
                <th className="px-10 py-8">SKU Identity</th>
                <th className="px-10 py-8 text-orange-400">Approved Product</th>
                <th className="px-10 py-8">Commercial Price</th>
                <th className="px-10 py-8 text-emerald-400 text-center">QC Verify</th>
                <th className="px-10 py-8">Listing Metadata</th>
                <th className="px-10 py-8 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {listingQueue.map((product) => {
                const meta = getListingMeta(product);
                
                return (
                  <tr 
                    key={product.id} 
                    onClick={() => navigate(`/listing/pipeline/${product.id}`)} 
                    className="hover:bg-orange-50/30 cursor-pointer group transition-all"
                  >
                    <td className="px-10 py-8">
                      <span className="font-mono text-xs font-black text-gray-900 bg-gray-100 px-3 py-1.5 rounded-lg border border-gray-200 uppercase tracking-tighter">
                        {product.id}
                      </span>
                    </td>
                    
                    <td className="px-10 py-8">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-300 border border-gray-100 group-hover:border-orange-200 group-hover:text-orange-500 transition-all">
                           <ShoppingBag size={24} />
                        </div>
                        <div>
                          <p className="font-black text-gray-900 uppercase text-sm leading-none italic">{product.name}</p>
                          <p className="text-[9px] text-gray-400 font-bold uppercase mt-2 tracking-widest">{product.category}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-10 py-8 font-black text-gray-900 text-sm">
                      ₹{product.price.toLocaleString() || '0.00'}
                    </td>

                    <td className="px-10 py-8 text-center">
                      <div className="inline-flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 text-[10px] font-black tracking-widest uppercase">
                         <CheckCircle2 size={14} /> Approved
                      </div>
                    </td>

                    <td className="px-10 py-8">
                      {meta.isListed ? (
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-blue-600 bg-blue-50 w-fit px-3 py-1.5 rounded-xl border border-blue-100 text-[9px] font-black uppercase">
                            <FileCheck size={12} /> Live Sync
                          </div>
                          <p className="text-[8px] font-bold text-gray-400 uppercase mt-1">Platform: <span className="text-gray-900">{meta.platform}</span></p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-orange-600 bg-orange-50 w-fit px-3 py-1.5 rounded-xl border border-orange-100 text-[9px] font-black uppercase italic animate-pulse">
                          <FileX size={12} /> Awaiting Sync
                        </div>
                      )}
                    </td>

                    <td className="px-10 py-8 text-right">
                      <div className="inline-flex items-center gap-3 bg-gray-900 text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest group-hover:bg-[#D97706] transition-all shadow-lg active:scale-95">
                        {meta.isListed ? 'Edit Matrix' : 'Initiate'} 
                        <ChevronRight size={16} />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          <div className="bg-gray-50 border-t border-gray-100 px-10 py-6 flex items-center justify-between text-[10px] font-black text-gray-400 uppercase tracking-widest">
            <div className="flex gap-8">
               <span className="flex items-center gap-2"><div className="w-2 h-2 bg-emerald-500 rounded-full"></div> QC Verified</span>
               <span className="flex items-center gap-2"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> Distributed</span>
            </div>
            <p>Total {listingQueue.length} assets ready for deployment</p>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-[4rem] border-4 border-dashed border-gray-100 p-32 text-center flex flex-col items-center justify-center animate-in zoom-in duration-500">
            <div className="w-24 h-24 bg-gray-50 rounded-[2rem] flex items-center justify-center mb-8 text-gray-200">
                <Sparkles size={56} />
            </div>
            <h3 className="text-3xl font-black text-gray-300 uppercase tracking-[0.3em] italic">Pipeline Empty</h3>
            <p className="text-gray-400 text-[11px] mt-4 font-bold uppercase tracking-[0.2em] max-w-sm leading-relaxed">
              Waiting for Reviewer approval on current Studio assets. New SKUs will pop up here automatically.
            </p>
        </div>
      )}

      {/* --- BOTTOM FLOATING STATS --- */}
      <div className="fixed bottom-8 right-8 bg-gray-900 text-white px-8 py-5 rounded-[2.5rem] shadow-2xl flex items-center gap-6 border border-white/10 backdrop-blur-xl">
         <div className="flex flex-col border-r border-white/10 pr-6">
            <span className="text-[8px] text-gray-500 font-black uppercase">Active Expert</span>
            {/* 🚀 4. Floating panel name replace kiya dynamic name se */}
            <span className="text-[11px] font-black uppercase italic text-orange-400">{user?.name || 'Authorized Staff'}</span>
         </div>
         <div className="flex flex-col">
            <span className="text-[8px] text-gray-500 font-black uppercase">System Pulse</span>
            <span className="text-[11px] font-black uppercase italic text-emerald-400 flex items-center gap-2">
               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></div> Optimized
            </span>
         </div>
      </div>
    </div>
  );
};

export default ListingPipeline;