import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
// 🚀 FIXED: Saare icons (Camera included) yahan properly imported hain
import { 
  Sparkles, CalendarDays, ChevronLeft, ChevronRight, 
  BellRing, Flower2, Loader2, Camera, ArrowLeft 
} from 'lucide-react';
import api from '../../api/axios';

const CreativeImages = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [holidays, setHolidays] = useState({});
  const [loading, setLoading] = useState(false);

  // 🚀 API FETCH: Indian/Hindu Festivals from Calendarific
  const fetchFestivals = useCallback(async (month, year) => {
    setLoading(true);
    try {
      // Bhai, apni free key yahan 'api_key=' ke baad daal dena
      // Signup at: calendarific.com (Free 1000 reqs/mo)
      const API_KEY = "YOUR_CALENDARIFIC_FREE_KEY"; 
      const response = await fetch(
        `https://calendarific.com/api/v2/holidays?&api_key=${API_KEY}&country=IN&year=${year}&month=${month}&type=religious`
      );
      const data = await response.json();
      
      const holidayMap = {};
      data.response?.holidays?.forEach(h => {
        const day = parseInt(h.date.datetime.day);
        holidayMap[day] = h.name;
      });
      setHolidays(holidayMap);
    } catch (err) {
      console.error("Calendar Sync Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFestivals(currentDate.getMonth() + 1, currentDate.getFullYear());
  }, [currentDate, fetchFestivals]);

  // 🚀 CALENDAR LOGIC
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  const monthName = currentDate.toLocaleString('default', { month: 'long' });
  const year = currentDate.getFullYear();

  const getHinduMonth = (m) => {
    const months = [
      "Pausha - Magha", "Magha - Phalguna", "Phalguna - Chaitra", 
      "Chaitra - Vaishakha", "Vaishakha - Jyeshtha", "Jyeshtha - Ashadha",
      "Ashadha - Shravana", "Shravana - Bhadrapada", "Bhadrapada - Ashwin",
      "Ashwin - Kartika", "Kartika - Margashirsha", "Margashirsha - Pausha"
    ];
    return months[m];
  };

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate.setMonth(currentDate.getMonth() + offset));
    setCurrentDate(new Date(newDate));
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA]">
      
      {/* --- HEADER --- */}
      <div className="mb-12">
        <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4">
          <Sparkles size={56} className="text-orange-500" /> Creative Images
        </h1>
        <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic leading-none">
          Cultural Roadmap & Digital Assets 2026
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* 🚀 HINDU CALENDAR CARD (Left) */}
        <div className="lg:col-span-5 bg-white rounded-[64px] p-10 border border-gray-100 shadow-2xl relative overflow-hidden h-fit">
          <div className="absolute -top-10 -right-10 opacity-5 text-orange-500 rotate-12 pointer-events-none">
             <Flower2 size={300} />
          </div>

          <div className="relative z-10">
            {/* Nav Header */}
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                <div className="bg-orange-500 p-4 rounded-2xl text-white shadow-2xl shadow-orange-100">
                  <CalendarDays size={32} />
                </div>
                <div>
                  <h3 className="text-3xl font-black uppercase italic tracking-tighter leading-none">{monthName}</h3>
                  <p className="text-[10px] font-bold text-orange-500 uppercase tracking-widest mt-1">{getHinduMonth(currentDate.getMonth())}</p>
                </div>
              </div>
              <div className="flex gap-2">
                 <button onClick={() => changeMonth(-1)} className="p-4 bg-gray-50 hover:bg-orange-500 hover:text-white rounded-2xl transition-all"><ChevronLeft size={20}/></button>
                 <button onClick={() => changeMonth(1)} className="p-4 bg-gray-50 hover:bg-orange-500 hover:text-white rounded-2xl transition-all"><ChevronRight size={20}/></button>
              </div>
            </div>

            {/* Grid Layout */}
            <div className="grid grid-cols-7 gap-2">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                <div key={d} className="text-center text-[10px] font-black uppercase text-gray-300 py-4">{d}</div>
              ))}
              
              {/* Empty slots */}
              {[...Array(firstDayOfMonth)].map((_, i) => <div key={`empty-${i}`} />)}

              {/* Date Cells */}
              {[...Array(daysInMonth)].map((_, i) => {
                const day = i + 1;
                const isToday = new Date().toDateString() === new Date(year, currentDate.getMonth(), day).toDateString();
                const festival = holidays[day];

                return (
                  <div key={day} className={`min-h-[90px] p-3 rounded-3xl border transition-all flex flex-col justify-between group
                    ${isToday ? 'bg-orange-500 border-orange-400 shadow-2xl shadow-orange-100 scale-105 z-10' : 'bg-gray-50/30 border-gray-50 hover:border-orange-200 hover:bg-white'}`}>
                    <span className={`text-xl font-black italic tracking-tighter ${isToday ? 'text-white' : 'text-gray-900 group-hover:text-orange-500'}`}>{day}</span>
                    
                    {festival && (
                      <div className={`text-[7px] font-black uppercase leading-tight p-1.5 rounded-lg text-center
                        ${isToday ? 'bg-white/20 text-white' : 'bg-orange-50 text-orange-600'}`}>
                        {festival.length > 15 ? festival.substring(0, 15) + '...' : festival}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {loading && (
              <div className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center rounded-[64px] z-20">
                <Loader2 className="animate-spin text-orange-500" size={48} />
              </div>
            )}
          </div>
        </div>

        {/* 🚀 CREATIVE IMAGE GRID (Right) */}
        <div className="lg:col-span-7 space-y-8">
           <div className="bg-gray-900 rounded-[64px] p-12 text-white shadow-2xl relative overflow-hidden min-h-[750px] border border-gray-800">
              <div className="flex items-center justify-between mb-16 relative z-10">
                 <div>
                    <h3 className="text-4xl font-black uppercase italic tracking-tighter">Campaign Matrix</h3>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mt-1">Aman, Sync Social Assets Here</p>
                 </div>
                 <button className="bg-orange-500 text-white px-10 py-5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:bg-white hover:text-gray-900 transition-all shadow-2xl shadow-orange-500/10">
                    Upload Banner
                 </button>
              </div>

              {/* Visual Placeholders */}
              <div className="grid grid-cols-2 gap-8 opacity-20 relative z-10">
                 {[1,2,3,4].map(i => (
                   <div key={i} className="aspect-video bg-white/5 border-2 border-dashed border-white/10 rounded-[48px] flex flex-col items-center justify-center group hover:border-orange-500 transition-all">
                      <Camera size={48} className="mb-4 text-gray-400 group-hover:text-orange-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Frame {i}</span>
                   </div>
                 ))}
              </div>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-5 grayscale">
                 <Sparkles size={150} className="text-orange-500 mb-6" />
              </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default CreativeImages;