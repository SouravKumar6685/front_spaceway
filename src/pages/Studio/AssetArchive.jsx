import React from 'react';
import { useQuery } from '@tanstack/react-query';
// 🚀 FIXED: Added Loader2 to the import list
import { 
  History, Eye, Calendar, Package, ArrowLeft, 
  Image as ImageIcon, Clock, Hash, Loader2 
} from 'lucide-react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';

const AssetArchive = () => {
  // 🚀 Step 1: Fetch all products to extract history
  const { data: products, isLoading } = useQuery({
    queryKey: ['asset-history'],
    queryFn: () => api.get('/products').then(res => res.data),
    refetchInterval: 5000 // Real-time sync every 5 seconds
  });

  // 🚀 Step 2: Extract and flatten all replaced assets from history
  const allReplaced = products?.flatMap(p => 
    (p.replaced_history || []).map(h => ({ 
      ...h, 
      productName: p.name, 
      productId: p.id,
      category: p.category 
    }))
  ).sort((a, b) => new Date(b.replaced_at) - new Date(a.replaced_at)) || [];

  // 🚀 Step 3: Handle Loading State
  if (isLoading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-orange-500" size={48} />
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA]">
      
      {/* HEADER SECTION */}
      <div className="mb-12">
        <Link to="/studio/capture" className="flex items-center gap-2 text-gray-400 hover:text-black mb-4 text-[10px] font-black uppercase tracking-widest transition-all">
          <ArrowLeft size={14} /> Back to Studio
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4">
              <History size={56} className="text-orange-500" /> Asset Archive
            </h1>
            <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic leading-none">
              Revision Control & Replaced Frame History
            </p>
          </div>
          <div className="bg-white px-8 py-4 rounded-[24px] border border-gray-100 shadow-sm">
             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Total Archived</span>
             <span className="text-3xl font-black text-gray-900 italic tracking-tighter">{allReplaced.length} Frames</span>
          </div>
        </div>
      </div>

      {/* 🚀 TABLE LAYOUT: Historical Overwrites */}
      <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest">
            <tr>
              <th className="px-10 py-7">Product Identity</th>
              <th className="px-10 py-7">Historical Frame</th>
              <th className="px-10 py-7">Variant Meta</th>
              <th className="px-10 py-7">Replacement Log</th>
              <th className="px-10 py-7 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {allReplaced.length > 0 ? allReplaced.map((item, idx) => (
              <tr key={idx} className="hover:bg-orange-50/30 transition-all group">
                {/* ID & Name */}
                <td className="px-10 py-8">
                  <div className="font-black text-xl text-gray-900 uppercase italic tracking-tighter leading-none">{item.productName}</div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[9px] font-bold text-gray-400 font-mono uppercase bg-gray-100 px-2 py-0.5 rounded">ID: {item.productId}</span>
                    <span className="text-[9px] font-black text-blue-600 uppercase italic tracking-widest">{item.category}</span>
                  </div>
                </td>

                {/* The Image (Thumbnail) */}
                <td className="px-10 py-8">
                  <div className="w-24 h-32 rounded-[24px] border-2 border-gray-100 overflow-hidden bg-white shadow-sm flex items-center justify-center p-1 group-hover:border-orange-200 transition-all">
                    <img 
                      src={`http://localhost:8000${item.url}`} 
                      className="w-full h-full object-contain rounded-[20px]" 
                      alt="Archived Asset"
                    />
                  </div>
                </td>

                {/* Color & Slot Info */}
                <td className="px-10 py-8">
                  <div className="inline-flex items-center gap-2 bg-gray-900 text-white px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest italic shadow-lg shadow-gray-200">
                    {item.color}
                  </div>
                  <div className="flex flex-col gap-1 mt-3">
                    <div className="flex items-center gap-2 text-gray-400 text-[9px] font-black uppercase tracking-widest">
                        <ImageIcon size={10} className="text-orange-500" /> {item.asset_key.split('_')[1]} Terminal
                    </div>
                    <div className="flex items-center gap-2 text-gray-400 text-[9px] font-black uppercase tracking-widest">
                        <Hash size={10} className="text-orange-500" /> Slot Index: {item.asset_key.split('_')[2]}
                    </div>
                  </div>
                </td>

                {/* Timestamp & Version */}
                <td className="px-10 py-8">
                  <div className="flex items-center gap-3 text-gray-900">
                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
                        <Clock size={16} />
                    </div>
                    <div>
                        <span className="text-[11px] font-black uppercase tracking-tighter block">
                            {new Date(item.replaced_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                            at {new Date(item.replaced_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                  </div>
                  {item.version && (
                    <div className="mt-2 text-[8px] font-black text-blue-500 uppercase bg-blue-50 px-2 py-0.5 rounded-md inline-block tracking-widest">
                        Revision v{item.version}
                    </div>
                  )}
                </td>

                {/* Action View */}
                <td className="px-10 py-8 text-right">
                   <button 
                    onClick={() => window.open(`http://localhost:8000${item.url}`, '_blank')}
                    className="bg-gray-900 text-white p-5 rounded-[24px] hover:bg-orange-500 transition-all opacity-0 group-hover:opacity-100 shadow-xl shadow-gray-200 active:scale-90"
                   >
                     <Eye size={20} />
                   </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="5" className="py-60 text-center">
                  <div className="flex flex-col items-center opacity-10 grayscale">
                    <History size={80} className="mb-6" />
                    <p className="text-xl font-black uppercase italic tracking-[0.3em]">No Overwrites Recorded</p>
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">Historical frames appear here after replacement</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetArchive;