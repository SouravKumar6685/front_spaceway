import React from 'react';
import { 
  Camera, Database, ShieldCheck, Box, UserCircle, 
  ClipboardList, CheckSquare, Sparkles, History, 
  BellRing, CameraOff, ExternalLink, Globe, Zap,
  ListTodo, BarChart3, LayoutGrid, FileSpreadsheet, MapPin 
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export const MENU_CONFIG = [
  // --- INVENTORY & LOGISTICS ---
  { label: "Master Catalog", icon: Database, path: "/catalog", allowed: ["ADMIN", "PRODUCT_MASTER"] },
  { label: "Zone Update", icon: MapPin, path: "/system/zone/update", allowed: ["ADMIN", "PRODUCT_MASTER"] },
  { label: "Purchase Orders", icon: ClipboardList, path: "/logistics/orders", allowed: ["ADMIN", "PRODUCT_MASTER"] },
  { label: "Zone Control", icon: Box, path: "/system/zones", allowed: ["ADMIN", "ZONE_MASTER"] },
  { label: "Zone Requests", icon: BellRing, path: "/logistics/requests", allowed: ["ADMIN", "ZONE_MASTER"] },

  // --- LISTING & DISTRIBUTION ---
  { label: "Listing Pipeline", icon: ListTodo, path: "/listing/pipeline", allowed: ["ADMIN", "LISTING_EXPERT"] },
  { label: "Listing Analytics", icon: BarChart3, path: "/listing/analytics", allowed: ["ADMIN", "LISTING_EXPERT"] },
  { label: "Inventory Hub", icon: LayoutGrid, path: "/listing/hub", allowed: ["ADMIN", "LISTING_EXPERT"] },
  { label: "Visual Registry", icon: FileSpreadsheet, path: "/listing/visual", allowed: ["ADMIN", "LISTING_EXPERT"] },

  // --- STUDIO OPERATIONS ---
  { label: "Image Digitalization", icon: Camera, path: "/studio/capture", allowed: ["ADMIN", "PHOTOGRAPHER"] },
  { label: "QC Approval", icon: CheckSquare, path: "/studio/approve", allowed: ["ADMIN", "REVIEWER"] },
  { label: "Approved/Rejected", icon: ShieldCheck, path: "/studio/review", allowed: ["ADMIN", "REVIEWER", "PHOTOGRAPHER"] },
  { label: "Image Correction", icon: CameraOff, path: "/studio/corrections", allowed: ["ADMIN", "PHOTOGRAPHER"] },
  { label: "Creative Images", icon: Sparkles, path: "/studio/creative", allowed: ["ADMIN", "PHOTOGRAPHER", "LISTING_EXPERT"] },
  
  { label: "Studio Archive", icon: History, path: "/studio/archive", allowed: ["ADMIN", "REVIEWER", "LISTING_EXPERT", "PHOTOGRAPHER"] },
  
  
  // --- SYSTEM MANAGEMENT ---
  { label: "Staff Manager", icon: UserCircle, path: "/admin/staff", allowed: ["ADMIN"] },
  
  // --- EXTERNAL INTEGRATIONS ---
  { 
    label: "TaskPilot", 
    icon: Zap, 
    path: "https://taskpilot.spaceway.io/login", 
    external: true, 
    allowed: ["ADMIN", "PRODUCT_MASTER", "ZONE_MASTER", "PHOTOGRAPHER", "LISTING_EXPERT", "REVIEWER"] 
  },
];

const Sidebar = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const userRoles = user?.role ? user.role.split(',') : [];
  const isAdmin = userRoles.includes('ADMIN');

  const NavItem = ({ label, icon: Icon, path, allowed, external }) => {
    const hasAccess = isAdmin || allowed.some(role => userRoles.includes(role));
    if (!hasAccess) return null;
    
    const isActive = !external && (location.pathname === path || location.pathname.startsWith(path + "/"));
    
    const handleClick = () => {
      if (external) {
        window.open(path, '_blank');
      } else {
        navigate(path);
      }
    };
    
    return (
      <div 
        onClick={handleClick} 
        className={`flex items-center gap-3 py-3 px-4 cursor-pointer transition-all text-[13px] rounded-2xl mx-2 mb-1 group ${
          isActive ? 'text-white font-black bg-gray-900 shadow-xl' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900 font-bold'
        }`}
      >
        <Icon size={18} className={isActive ? 'text-orange-500' : 'text-gray-400 group-hover:text-orange-500'} />
        <span className="truncate uppercase tracking-tight flex-1">{label}</span>
        {external && <ExternalLink size={10} className="opacity-0 group-hover:opacity-40" />}
      </div>
    );
  };

  return (
    <>
      <div className="fixed left-0 top-0 w-64 h-screen bg-white border-r border-gray-100 flex flex-col font-sans shadow-sm z-50">
        <div className="px-6 py-10 border-b border-gray-50 text-center">
          <h1 className="text-2xl font-black text-gray-900 tracking-tighter uppercase italic leading-none">
            Needleman<span className="text-orange-500">.</span>
          </h1>
          <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.3em] mt-2 italic leading-none">Catalog OS RBAC</p>
        </div>

        <div className="flex-1 overflow-y-auto pt-6 pb-4 custom-scrollbar">
          <div className="px-5 py-2 mb-2 uppercase text-[9px] font-black text-gray-300 tracking-[0.2em]">Management Terminal</div>
          {MENU_CONFIG.map((item) => (
            <NavItem 
              key={item.path} 
              label={item.label} 
              icon={item.icon} 
              path={item.path} 
              allowed={item.allowed} 
              external={item.external}
            />
          ))}
        </div>

        <div className="py-8 px-8 border-t-2 border-gray-100 bg-gray-50/20 mt-auto">
          <a href="https://taskpilot.spaceway.io/login" target="_blank" rel="noopener noreferrer" className="block w-full opacity-90 hover:opacity-100 transition-all hover:scale-105 transform duration-300">
            <img src="https://spaceway.io/assets/Logo-DpwPbG2B.JPG" alt="Spaceway Logo" className="w-full h-auto object-contain drop-shadow-sm" />
          </a>
        </div>
      </div>
      <div className="w-64 flex-shrink-0"></div>
    </>
  );
};

export default Sidebar;