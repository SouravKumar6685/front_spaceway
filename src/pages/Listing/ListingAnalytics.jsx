import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, BarChart, Bar, Legend
} from 'recharts';
import { 
  ListTodo, ChevronRight, Loader2, TrendingUp, Users, 
  Globe, CheckCircle2, Calendar, Award, LayoutDashboard,
  ArrowUpRight, Target, Activity, Zap, ShoppingBag, History
} from 'lucide-react';
import api from '../../api/axios';

const ListingAnalytics = () => {
  const navigate = useNavigate();
  
  // 🚀 Fetch products for data crunching
  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const res = await api.get('/products');
      return res.data;
    }
  });

  // 📊 DATA CRUNCHING LOGIC
  const stats = useMemo(() => {
    if (!products || !Array.isArray(products)) return null;

    const listedItems = products.filter(p => p.listing?.platform && p.listing?.company);
    const pendingItems = products.filter(p => p.studio_status === "APPROVED" && (!p.listing?.platform));
    
    const dateGroups = {};
    const platformGroups = {};
    const userGroups = {};
    const categoryGroups = {};

    listedItems.forEach(p => {
      // 1. Date grouping (Daily Velocity)
      const date = p.listing.date || 'Unknown';
      dateGroups[date] = (dateGroups[date] || 0) + 1;

      // 2. Platform grouping
      const platforms = String(p.listing.platform || '').split(', ');
      platforms.forEach(plat => {
        if(plat) platformGroups[plat] = (platformGroups[plat] || 0) + 1;
      });

      // 3. User grouping (Efficiency)
      const user = p.listing.listed_by || 'Unknown';
      userGroups[user] = (userGroups[user] || 0) + 1;

      // 4. Category grouping
      const cat = p.category || 'Other';
      categoryGroups[cat] = (categoryGroups[cat] || 0) + 1;
    });

    const dailyTrend = Object.keys(dateGroups)
      .sort((a, b) => new Date(a) - new Date(b))
      .map(date => ({
        name: date.split('-').slice(0, 2).join(' '), 
        count: dateGroups[date]
      })).slice(-10);

    const platformData = Object.keys(platformGroups).map(p => ({
      name: p, value: platformGroups[p]
    }));

    const categoryData = Object.keys(categoryGroups).map(c => ({
      name: c.toUpperCase(), count: categoryGroups[c]
    })).sort((a, b) => b.count - a.count).slice(0, 6);

    const userData = Object.keys(userGroups).map(u => ({
      name: u, listings: userGroups[u]
    })).sort((a, b) => b.listings - a.listings);

    const recentPulse = listedItems
      .sort((a, b) => new Date(b.listing.date) - new Date(a.listing.date))
      .slice(0, 5);

    return {
      totalListed: listedItems.length,
      totalPending: pendingItems.length,
      dailyTrend,
      platformData,
      categoryData,
      userData,
      recentPulse,
      efficiency: Math.round((listedItems.length / (products.length || 1)) * 100)
    };
  }, [products]);

  const CHART_COLORS = ['#D97706', '#000000', '#4B5563', '#9CA3AF', '#F59E0B', '#1e7145'];

  if (isLoading) return (
    <div className="flex flex-col items-center justify-center h-[80vh] bg-white">
        <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
        <span className="text-[10px] font-black text-gray-400 uppercase tracking-[0.5em]">Crunching Performance Data...</span>
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto font-sans bg-white min-h-screen">
      
      {/* --- HEADER SECTION --- */}
      <div className="mb-12 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Zap size={14} className="text-orange-500 fill-orange-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Inventory Intelligence Hub</span>
          </div>
          <h1 className="text-6xl font-black text-gray-900 tracking-tighter uppercase leading-none italic">
            Listing <span className="text-orange-500">Analytics</span>
          </h1>
        </div>
        
        <button 
          onClick={() => navigate('/listing/pipeline')}
          className="group bg-gray-900 text-white px-8 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-widest flex items-center gap-3 hover:bg-orange-500 transition-all shadow-2xl active:scale-95"
        >
          Access Pipeline <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {/* --- CORE METRICS GRID --- */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        {[
          { label: 'Total Syncs', val: stats.totalListed, icon: CheckCircle2, color: 'text-gray-900', bg: 'bg-gray-50' },
          { label: 'Pending Queue', val: stats.totalPending, icon: Activity, color: 'text-orange-600', bg: 'bg-orange-50' },
          { label: 'Platform Load', val: stats.platformData.length, icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Sync Efficiency', val: `${stats.efficiency}%`, icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50' },
        ].map((stat, i) => (
          <div key={i} className={`${stat.bg} p-8 rounded-[3rem] border border-transparent hover:border-gray-200 transition-all shadow-sm group`}>
            <div className="flex justify-between items-start mb-4">
               <stat.icon size={28} className={`${stat.color} group-hover:scale-110 transition-transform`} />
               <span className="text-[8px] font-black uppercase tracking-widest text-gray-300">Live Metric</span>
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{stat.label}</p>
            <h3 className={`text-4xl font-black truncate ${stat.color}`}>{stat.val}</h3>
          </div>
        ))}
      </div>

      {/* --- PRIMARY CHARTS GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        
        {/* Chart 1: Output Velocity (Dark Theme) */}
        <div className="lg:col-span-2 bg-gray-900 p-10 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between mb-12 relative z-10">
            <div>
               <h3 className="text-2xl font-black uppercase tracking-tighter italic">Output Velocity</h3>
               <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-1">10-Day Performance Distribution</p>
            </div>
            <div className="p-3 bg-white/5 rounded-2xl text-orange-500"><TrendingUp size={24} /></div>
          </div>
          <div className="h-80 relative z-10">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.dailyTrend}>
                <defs>
                  <linearGradient id="listingGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#222" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#555'}} dy={15}/>
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#555'}} />
                <Tooltip contentStyle={{ borderRadius: '24px', border: 'none', backgroundColor: '#111', color: '#fff' }} />
                <Area type="monotone" dataKey="count" stroke="#D97706" strokeWidth={5} fill="url(#listingGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <Activity className="absolute -right-10 -bottom-10 text-white/5" size={300} />
        </div>

        {/* Chart 2: Category Mix */}
        <div className="bg-white p-10 rounded-[4rem] border border-gray-100 shadow-xl">
          <h3 className="text-xl font-black uppercase tracking-tighter mb-1 text-gray-900 italic">Category Mix</h3>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-10">Top Performing Niches</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.categoryData} layout="vertical">
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#111'}} width={80} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" fill="#111" radius={[0, 15, 15, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        
        {/* Live Pulse Section */}
        <div className="bg-white p-10 rounded-[4rem] border border-gray-100 shadow-xl">
          <div className="flex items-center gap-4 mb-10">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl"><History size={24} /></div>
            <h3 className="text-2xl font-black uppercase tracking-tighter italic">Live Sync Pulse</h3>
          </div>
          <div className="space-y-4">
            {stats.recentPulse.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-5 bg-gray-50 rounded-[2rem] border border-transparent hover:border-orange-200 transition-all group">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-gray-300 border border-gray-100 shadow-sm group-hover:text-orange-500 transition-colors">
                    <ShoppingBag size={22} />
                  </div>
                  <div>
                    <p className="text-sm font-black uppercase text-gray-900 leading-none">{item.name}</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase mt-2 tracking-widest">{item.id} • {item.listing.platform}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9px] font-black px-3 py-1.5 bg-emerald-100 text-emerald-700 rounded-xl uppercase tracking-tighter border border-emerald-200">Deployed</span>
                  <p className="text-[8px] font-bold text-gray-400 mt-2 uppercase tracking-widest">{item.listing.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Share Pie Chart */}
        <div className="bg-gray-50 p-10 rounded-[4rem] border border-gray-100 shadow-inner overflow-hidden relative">
           <div className="flex items-center justify-between mb-8 relative z-10">
              <h3 className="text-2xl font-black uppercase tracking-tighter text-gray-900 italic">Platform Share</h3>
              <Globe size={24} className="text-gray-300" />
           </div>
           <div className="h-72 relative z-10">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={stats.platformData} innerRadius={70} outerRadius={100} paddingAngle={8} dataKey="value">
                    {stats.platformData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{fontSize: '9px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px'}} />
                </PieChart>
             </ResponsiveContainer>
           </div>
           <Globe className="absolute -left-20 -bottom-20 text-white opacity-50" size={350} />
        </div>
      </div>

      {/* --- LEADERBOARD: EXPERT PERFORMANCE --- */}
      <div className="bg-white p-12 rounded-[5rem] border border-gray-100 shadow-2xl">
        <div className="flex items-center justify-between mb-12">
           <div>
              <h3 className="text-3xl font-black uppercase tracking-tighter italic">Expert Leaderboard</h3>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Active Tracker • Productivity Ranking</p>
           </div>
           <Award size={36} className="text-orange-500" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stats.userData.map((u, idx) => (
            <div key={u.name} className="bg-gray-50 p-8 rounded-[3rem] flex items-center justify-between border-2 border-transparent hover:border-orange-500 hover:bg-white transition-all group cursor-default">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 bg-gray-900 rounded-[1.5rem] flex items-center justify-center font-black text-2xl text-orange-500 shadow-xl group-hover:scale-110 transition-transform">
                  {idx + 1}
                </div>
                <div>
                  <p className="text-lg font-black uppercase text-gray-900 leading-none mb-2">{u.name}</p>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]"></div>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest">Active Node</p>
                  </div>
                </div>
              </div>
              <div className="text-right border-l border-gray-200 pl-8">
                <p className="text-4xl font-black text-gray-900 leading-none">{u.listings}</p>
                <p className="text-[9px] font-black text-orange-500 uppercase tracking-tighter mt-2">Items Synced</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ListingAnalytics;