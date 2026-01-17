import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  FileSpreadsheet, Download, Loader2, CheckCircle2, 
  Image as ImageIcon, Maximize2, ZoomIn, ZoomOut, 
  RefreshCw, X, Grid, List, Eye, EyeOff, Search, TableProperties
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const VisualRegistry = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [refreshKey, setRefreshKey] = useState(Date.now());

  // 1. Fetch Products from Registry
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data;
    }
  });

  // 🚀 LOGIC: Flatten Products into Variant Rows (One row per size)
  const flattenedRows = useMemo(() => {
    if (!products) return [];
    const rows = [];
    const today = new Date();
    const dateCode = `${String(today.getDate()).padStart(2, '0')}${today.toLocaleString('en-GB', { month: 'short' }).toUpperCase()}${String(today.getFullYear()).slice(-2)}`;

    products.forEach(p => {
      const l = p.listing || {};
      const sizes = l.size ? l.size.split(',').map(s => s.trim()).filter(s => s) : ['NA'];
      const platformChar = l.platform ? l.platform[0].toUpperCase() : 'P';
      const initials = (l.listed_by || user?.name || "US").split(' ').map(n => n[0]).join('').toUpperCase();
      const colorCode = p.colors?.length > 0 ? p.colors.map(c => c.slice(0, 3).toUpperCase()).join('_') : 'NA';

      sizes.forEach(s => {
        const sku = `${dateCode}_${platformChar}${initials}_${colorCode}_${s.replace(/\s+/g, '').toUpperCase()}`;
        rows.push({
          ...p,
          variant_sku: sku,
          individual_size: s,
          mainImage: p.assets && Object.keys(p.assets).length > 0 ? `http://localhost:8000${p.assets[Object.keys(p.assets)[0]]}` : null
        });
      });
    });

    return rows.filter(r => 
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.variant_sku.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm, user]);

  const handleExport = () => {
    window.location.href = 'http://localhost:8000/api/products/export/csv';
    toast.success("SEO Dataset Export Started...");
  };

  if (isLoading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-white">
      <Loader2 className="animate-spin text-emerald-600 mb-4" size={48} />
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Building Visual Spreadsheet...</span>
    </div>
  );

  return (
    <div className="h-screen flex flex-col bg-[#f3f4f6] font-sans overflow-hidden">
      
      {/* --- EXCEL STYLE HEADER --- */}
      <div className="bg-[#1e7145] p-3 flex justify-between items-center text-white shadow-2xl z-30">
        <div className="flex items-center gap-4 px-4 border-r border-white/20 mr-4">
          <FileSpreadsheet size={22} className="text-emerald-200" />
          <div>
            <h1 className="text-sm font-black uppercase tracking-widest">Master_Visual_Registry_2026.xlsx</h1>
            <p className="text-[8px] font-bold opacity-60 uppercase">Authenticated Session: {user?.name}</p>
          </div>
        </div>

        <div className="flex-1 flex items-center gap-8">
           <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-200" size={14} />
              <input 
                className="w-full bg-white/10 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-xs font-bold outline-none focus:bg-white/20 placeholder:text-emerald-200/50" 
                placeholder="Find in sheet (Name, ID, or SKU)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
           </div>
           <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-tighter opacity-80 border-l border-white/10 pl-8">
              <span className="flex items-center gap-1"><CheckCircle2 size={12}/> Pro-SKU Logic Active</span>
              <span className="flex items-center gap-1"><TableProperties size={12}/> {flattenedRows.length} Active Rows</span>
           </div>
        </div>

        <div className="flex gap-2 ml-4">
          <button onClick={handleExport} className="bg-white/10 hover:bg-emerald-500 px-6 py-2 rounded-lg font-black text-[10px] flex items-center gap-2 transition-all border border-white/10 shadow-lg">
            <Download size={14} /> EXPORT DATA
          </button>
        </div>
      </div>

      {/* --- SPREADSHEET GRID --- */}
      <div className="flex-1 overflow-auto bg-gray-300 p-0.5 custom-scrollbar">
        <table className="border-collapse table-fixed min-w-[8500px] bg-white text-[12px] shadow-2xl">
          <thead className="sticky top-0 z-20 bg-gray-100 shadow-sm text-[9px] font-black uppercase text-gray-500">
            <tr className="h-12">
              <th className="sticky left-0 z-25 bg-gray-200 border border-gray-300 w-14 text-center">#</th>
              <th className="sticky left-14 z-25 bg-[#333] text-white border border-gray-400 px-4 w-40 text-left">Parent_ID</th>
              
              <th className="border border-gray-300 bg-orange-100 text-orange-900 w-48 px-4 text-center">Visual_Asset</th>
              <th className="border border-gray-300 bg-blue-100 text-blue-900 w-64 px-4 text-left">Generated_Variant_SKU</th>
              <th className="border border-gray-300 bg-emerald-50 text-emerald-900 w-32 px-4 text-center">Size_ID</th>
              <th className="border border-gray-300 w-48 px-4 text-left">Product_Name</th>
              <th className="border border-gray-300 w-32 px-4">Price_INR</th>
              <th className="border border-gray-300 w-40 px-4 text-left">Category</th>
              <th className="border border-gray-300 w-40 px-4 text-left">Target_Platform</th>
              <th className="border border-gray-300 w-48 px-4 text-left">Company_Entity</th>
              
              {/* Metadata Columns */}
              <th className="border border-gray-300 w-40 px-4 text-left">Material</th>
              <th className="border border-gray-300 w-40 px-4 text-left">Style</th>
              <th className="border border-gray-300 w-40 px-4 text-left">Season</th>
              <th className="border border-gray-300 w-64 px-4 text-left">Features</th>
              
              {/* SEO Content Columns */}
              <th className="border border-gray-300 w-[600px] px-6 bg-blue-50 font-black text-blue-700 text-left italic">SEO_Product_Title</th>
              <th className="border border-gray-300 w-[1200px] px-6 bg-blue-50 font-black text-blue-700 text-left">SEO_Meta_Description</th>
              <th className="border border-gray-300 w-40 px-4 text-right">Audit_Status</th>
            </tr>
          </thead>
          
          <tbody className="font-medium text-gray-700">
            {flattenedRows.map((row, idx) => (
              <tr key={idx} className="h-28 hover:bg-blue-50 border-b border-gray-200 transition-colors group">
                <td className="sticky left-0 z-10 bg-gray-50 border border-gray-300 text-center text-[10px] text-gray-400 font-black italic">{idx + 1}</td>
                <td className="sticky left-14 z-10 bg-white border border-gray-300 px-4 font-black text-orange-600 font-mono text-sm">{row.id}</td>
                
                {/* 🚀 Visual Cell */}
                <td className="border border-gray-300 px-4 text-center">
                  <div 
                    className="w-20 h-24 mx-auto bg-gray-100 rounded-lg overflow-hidden border-2 border-white shadow-md cursor-zoom-in hover:scale-110 transition-transform"
                    onClick={() => row.mainImage && setSelectedImage(row.mainImage)}
                  >
                    {row.mainImage ? (
                      <img src={`${row.mainImage}?t=${refreshKey}`} className="w-full h-full object-cover" alt="asset" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full opacity-20"><ImageIcon size={20}/></div>
                    )}
                  </div>
                </td>

                <td className="border border-gray-300 px-4 font-black text-blue-700 font-mono tracking-tighter bg-blue-50/10 text-sm">{row.variant_sku}</td>
                <td className="border border-gray-300 px-4 font-black bg-emerald-50 text-emerald-700 text-center text-sm">{row.individual_size}</td>
                <td className="border border-gray-300 px-4 font-black text-gray-900 uppercase truncate">{row.name}</td>
                <td className="border border-gray-300 px-4 font-black text-gray-800">₹{row.price?.toLocaleString()}</td>
                <td className="border border-gray-300 px-4 uppercase text-gray-400 font-bold">{row.category}</td>
                <td className="border border-gray-300 px-4"><span className="px-2 py-1 bg-gray-100 rounded-md text-[10px] font-black uppercase">{row.listing?.platform || '-'}</span></td>
                <td className="border border-gray-300 px-4 font-black text-gray-500 italic">{row.listing?.company || '-'}</td>

                <td className="border border-gray-300 px-4 uppercase">{row.listing?.material || '-'}</td>
                <td className="border border-gray-300 px-4 uppercase">{row.listing?.style || '-'}</td>
                <td className="border border-gray-300 px-4 uppercase">{row.listing?.season || '-'}</td>
                <td className="border border-gray-300 px-4 uppercase truncate text-gray-400">{row.listing?.functional_features || '-'}</td>

                {/* 🚀 SEO Data (High density) */}
                <td className="border border-gray-300 px-6 font-bold text-gray-800 truncate leading-relaxed">
                  {row.name} - {row.individual_size} {row.listing?.material} {row.listing?.style} in {row.colors?.join(', ')}
                </td>
                <td className="border border-gray-300 px-6 text-[11px] text-gray-500 leading-snug line-clamp-3">
                  Shop the latest {row.name} from {row.listing?.brand || 'Needleman'}. Made with premium {row.listing?.material}, this {row.listing?.style} is perfect for {row.listing?.occasion}. Available in {row.colors?.join(' & ')} colorways.
                </td>
                
                <td className="border border-gray-300 px-4 text-right">
                   <span className={`text-[9px] font-black px-3 py-1 rounded-full uppercase ${row.studio_status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                      {row.studio_status}
                   </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- IMAGE LIGHTBOX --- */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-10 animate-in fade-in duration-300" onClick={() => setSelectedImage(null)}>
          <button className="absolute top-10 right-10 text-white hover:text-orange-500 transition-colors"><X size={48}/></button>
          <img src={selectedImage} className="max-w-full max-h-full rounded-2xl shadow-[0_0_100px_rgba(0,0,0,0.5)] border-4 border-white/10" onClick={(e) => e.stopPropagation()} />
          <div className="absolute bottom-10 bg-white/10 backdrop-blur-md px-8 py-4 rounded-2xl flex gap-6 text-white border border-white/10">
             <div className="flex flex-col"><span className="text-[10px] font-black uppercase text-gray-400">Master Asset</span><span className="text-sm font-bold">Slot 01_Main</span></div>
             <button onClick={(e) => { e.stopPropagation(); window.open(selectedImage, '_blank') }} className="flex items-center gap-2 bg-orange-500 px-5 py-2 rounded-xl text-xs font-black uppercase hover:bg-orange-600">Download Raw</button>
          </div>
        </div>
      )}

      {/* --- EXCEL FOOTER STATUS --- */}
      <div className="bg-white border-t border-gray-200 py-2 px-6 flex items-center justify-between shadow-inner">
        <div className="flex items-center gap-6">
           <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase">
             <div className="w-3 h-3 bg-emerald-500 rounded-sm"></div> Ready for Upload
           </div>
           <div className="flex items-center gap-2 text-[10px] font-black text-gray-500 uppercase">
             <div className="w-3 h-3 bg-orange-500 rounded-sm"></div> Missing Metadata
           </div>
        </div>
        <p className="text-[10px] font-black text-[#1e7145] uppercase italic">System Ready • Multi-Variant Logic Enabled</p>
      </div>
    </div>
  );
};

export default VisualRegistry;