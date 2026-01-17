import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  UploadCloud, CheckCircle2, Palette, Sparkles, 
  ArrowLeft, Loader2, Camera, Layers, Zap, 
  ShieldCheck, Clock, AlertCircle, ArrowRight, 
  BarChart, Edit3, Settings, FileImage
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios';

const PhotoDashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalColors: 0,
    uploadedAssets: 0,
    approvedAssets: 0,
    rejectedAssets: 0,
    pendingAssets: 0
  });

  useEffect(() => {
    const fetchProductData = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/products/${id}`);
        const data = res.data;
        setProduct(data);
        
        const totalColors = data.colors?.length || 0;
        const assets = data.assets || {};
        const photoStatuses = data.photo_statuses || {};
        
        let uploadedAssets = 0;
        let approvedAssets = 0;
        let rejectedAssets = 0;
        
        data.colors?.forEach(color => {
          const colorAssets = Object.keys(assets).filter(k => k.startsWith(`${color}_`)).length;
          uploadedAssets += colorAssets;
          approvedAssets += Object.keys(photoStatuses)
            .filter(k => k.startsWith(`${color}_`) && photoStatuses[k] === 'APPROVED').length;
          rejectedAssets += Object.keys(photoStatuses)
            .filter(k => k.startsWith(`${color}_`) && photoStatuses[k] === 'REJECTED').length;
        });
        
        const totalPossibleAssets = totalColors * 10;
        setStats({
          totalColors,
          uploadedAssets,
          approvedAssets,
          rejectedAssets,
          pendingAssets: totalPossibleAssets - uploadedAssets
        });
      } catch (err) {
        toast.error('Failed to load product');
        navigate('/studio/capture');
      } finally { setLoading(false); }
    };
    fetchProductData();
  }, [id, navigate]);

  const isFullyApproved = product?.studio_status === "APPROVED";
  const uploadPercentage = stats.totalColors > 0 ? Math.round((stats.uploadedAssets / (stats.totalColors * 10)) * 100) : 0;
  const approvalPercentage = stats.totalColors > 0 ? Math.round((stats.approvedAssets / (stats.totalColors * 10)) * 100) : 0;

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Loading Production Dashboard...</span>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto min-h-screen">
      
      {/* HEADER */}
      <div className="mb-10 flex items-center justify-between">
        <Link to="/studio/capture" className="flex items-center gap-2 text-gray-400 hover:text-orange-500 text-[9px] font-black uppercase tracking-widest transition-colors">
          <ArrowLeft size={12} /> Studio Hub
        </Link>
        <div className="flex gap-3">
          <span className="bg-black text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase italic tracking-tighter">{product.category}</span>
          <span className="bg-white text-gray-400 px-3 py-1.5 rounded-xl text-[9px] font-black border border-gray-200 font-mono italic uppercase">ID: {product.id}</span>
        </div>
      </div>

      {/* TOP BANNER */}
      <div className="bg-gradient-to-r from-[#1f2937] to-[#111827] rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden border border-gray-800 mb-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-orange-500 rounded-[30px] flex items-center justify-center shadow-2xl"><Camera size={32} /></div>
            <div>
              <h1 className="text-4xl font-black uppercase italic tracking-tighter">{product.name}</h1>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Production Terminal • {product.colors?.length || 0} Variants</p>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-full text-[10px] font-black uppercase shadow-lg ${isFullyApproved ? 'bg-emerald-500' : 'bg-orange-500'}`}>
            {isFullyApproved ? '✓ Reviewed' : 'In Production'}
          </div>
        </div>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-10">
        <SummaryCard icon={<UploadCloud/>} label="Assets" val={stats.uploadedAssets} total={stats.totalColors * 10} percent={uploadPercentage} color="blue" />
        <SummaryCard icon={<CheckCircle2/>} label="Approved" val={stats.approvedAssets} total={stats.totalColors * 10} percent={approvalPercentage} color="emerald" />
        <SummaryCard icon={<Palette/>} label="Variants" val={stats.totalColors} total="colors" color="purple" isCount />
        <SummaryCard icon={<ShieldCheck/>} label="Progress" val={`${uploadPercentage}%`} total="Done" color="orange" isStatus />
      </div>

      {/* ACTION CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <ActionCard title="Image Upload" desc="8 Photos + 2 Videos per color" icon={<UploadCloud size={32}/>} onClick={() => navigate(`/studio/upload/${id}`)} />
        <ActionCard title="Approval Status" desc="Track QC progress live" icon={<CheckCircle2 size={32}/>} variant="emerald" />
        <ActionCard title="Creative" desc="Editing & retouching" icon={<FileImage size={32}/>} isLocked />
        <ActionCard title="Correction" desc="Quality batch fixes" icon={<Edit3 size={32}/>} isLocked />
      </div>

      {/* VARIANTS STATUS */}
      <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-lg">
        <h3 className="text-lg font-black uppercase text-gray-900 flex items-center gap-3 mb-8 border-b pb-5">
          <Palette size={20} className="text-orange-500" /> Variant Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {product.colors?.map(color => (
            <div key={color} onClick={() => navigate(`/studio/upload/${id}?color=${color}`)} className="p-5 rounded-2xl border border-gray-100 bg-gray-50/50 hover:shadow-md transition-all cursor-pointer">
              <span className="text-sm font-black uppercase block mb-4">{color}</span>
              <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                <div className="bg-orange-500 h-full" style={{ width: `${(Object.keys(product.assets || {}).filter(k => k.startsWith(color)).length) * 10}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Sub-components for clean code
const SummaryCard = ({ icon, label, val, total, percent, color, isCount, isStatus }) => (
  <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-lg">
    <div className={`w-10 h-10 rounded-xl bg-${color}-50 text-${color}-600 flex items-center justify-center mb-4`}>{icon}</div>
    <p className="text-[10px] font-black text-gray-400 uppercase mb-1">{label}</p>
    <div className="flex items-baseline gap-1"><span className="text-2xl font-black">{val}</span>{!isStatus && <span className="text-gray-400 text-xs font-bold">/ {total}</span>}</div>
    {!isCount && !isStatus && <div className="w-full bg-gray-100 h-1 rounded-full mt-3 overflow-hidden"><div className={`bg-${color}-500 h-full`} style={{ width: `${percent}%` }}></div></div>}
  </div>
);

const ActionCard = ({ title, desc, icon, onClick, isLocked, variant = 'orange' }) => (
  <div onClick={onClick} className={`bg-white rounded-3xl border-2 p-8 shadow-xl transition-all ${isLocked ? 'opacity-40 cursor-not-allowed' : 'border-gray-50 hover:border-orange-500 cursor-pointer hover:scale-105'}`}>
    <div className={`w-14 h-14 rounded-2xl bg-${variant}-500 text-white flex items-center justify-center mb-6`}>{icon}</div>
    <h3 className="text-md font-black uppercase mb-1">{title}</h3>
    <p className="text-[9px] text-gray-500 font-bold uppercase">{isLocked ? 'Feature Locked' : desc}</p>
  </div>
);

export default PhotoDashboard;