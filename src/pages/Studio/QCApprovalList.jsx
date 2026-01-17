// Path: frontend/src/pages/Studio/QCApprovalList.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, Eye, Loader2, AlertCircle, Camera, CheckCircle2, Clock } from 'lucide-react';
import api from '../../api/axios';

const QCApprovalList = () => {
  const navigate = useNavigate();

  const { data: products, isLoading, isError } = useQuery({
    queryKey: ['products'],
    queryFn: () => api.get('/products').then(res => res.data),
    refetchInterval: 5000,
  });

  const reviewQueue = products?.filter(p => (p.assets && Object.keys(p.assets).length > 0)) || [];

  if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-orange-500" size={48} /></div>;

  return (
    <div className="p-10 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA]">
      <div className="mb-12">
        <h1 className="text-5xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4">
          <ShieldCheck size={48} className="text-orange-500" /> Review Queue
        </h1>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 italic">QC Authorization Terminal • Live Sync</p>
      </div>

      <div className="bg-white rounded-[48px] border border-gray-100 shadow-2xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest">
              <th className="px-10 py-6">Product Identity</th>
              <th className="px-10 py-6">Asset Progress</th>
              <th className="px-10 py-6">Approval Status</th>
              <th className="px-10 py-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {reviewQueue.map((p) => {
              const totalAssets = Object.keys(p.assets || {}).length;
              const approved = Object.values(p.photo_statuses || {}).filter(s => s === 'APPROVED').length;
              const rejected = Object.values(p.photo_statuses || {}).filter(s => s === 'REJECTED').length;

              return (
                <tr key={p.id} onClick={() => navigate(`/studio/workflow/${p.id}`)} className="hover:bg-orange-50/30 cursor-pointer transition-all group">
                  <td className="px-10 py-8">
                    <div className="font-black text-xl text-gray-900 uppercase italic tracking-tighter">{p.name}</div>
                    <div className="text-[10px] font-bold text-gray-400 font-mono mt-1 uppercase">SKU: {p.id} • {p.category}</div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="flex items-center gap-4">
                        <div className="w-32 bg-gray-100 h-2 rounded-full overflow-hidden">
                            <div className="bg-orange-500 h-full" style={{ width: `${(totalAssets/((p.colors?.length || 1)*10))*100}%` }} />
                        </div>
                        <span className="text-xs font-black">{totalAssets} Frames</span>
                    </div>
                    <div className="flex gap-2 mt-2">
                        <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded">Pass: {approved}</span>
                        <span className="text-[8px] font-black uppercase px-2 py-0.5 bg-rose-50 text-rose-600 rounded">Fail: {rejected}</span>
                    </div>
                  </td>
                  <td className="px-10 py-8">
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase ${p.studio_status === 'APPROVED' ? 'bg-emerald-500 text-white' : 'bg-orange-100 text-orange-600'}`}>
                      {p.studio_status}
                    </span>
                  </td>
                  <td className="px-10 py-8 text-right">
                    <button className="bg-gray-900 text-white px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all flex items-center gap-2 ml-auto">
                        Begin Review <Eye size={14}/>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default QCApprovalList;