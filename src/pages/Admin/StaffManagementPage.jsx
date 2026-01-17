import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, UserPlus, Trash2, Loader2, 
  CheckCircle2, User as UserIcon, Lock, Fingerprint 
} from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const StaffManagementPage = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', username: '' });
  const [selectedRoles, setSelectedRoles] = useState([]);

  // 🚀 System Roles Configuration
  const ROLES_LIST = [
    { id: 'ADMIN', label: 'System Admin', desc: 'Full Access' },
    { id: 'PHOTOGRAPHER', label: 'Photographer', desc: 'Studio Capture' },
    { id: 'REVIEWER', label: 'QC Reviewer', desc: 'Asset Approval' },
    { id: 'LISTING_EXPERT', label: 'Listing Expert', desc: 'Catalog Data' },
    { id: 'ZONE_MASTER', label: 'Zone Master', desc: 'Inventory Logic' },
    { id: 'PRODUCT_MASTER', label: 'Product Master', desc: 'SKU Creation' },
  ];

  const fetchStaff = async () => {
    try {
      const res = await api.get('/staff');
      setStaff(res.data);
    } catch (err) {
      toast.error("Registry Sync Failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStaff(); }, []);

  // 🚀 Role Toggling Logic (Multi-select)
  const toggleRole = (roleId) => {
    setSelectedRoles(prev => 
      prev.includes(roleId) ? prev.filter(r => r !== roleId) : [...prev, roleId]
    );
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    if (selectedRoles.length === 0) return toast.error("Bhai, kam se kam ek role select karo!");
    
    setSubmitting(true);
    try {
      // Roles ko comma-separated string banakar bhej rahe hain
      const payload = { 
        ...formData, 
        role: selectedRoles.join(',') 
      };
      await api.post('/staff', payload);
      
      toast.success("Staff Provisioned Successfully!");
      setFormData({ name: '', username: '' });
      setSelectedRoles([]);
      fetchStaff();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Provisioning Failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Bhai, pakka is access ko revoke karna hai?")) return;
    try {
      await api.delete(`/staff/${id}`);
      toast.success("Staff Access Revoked");
      fetchStaff();
    } catch (err) {
      toast.error("Revoke failed");
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-white">
      <Loader2 className="animate-spin text-orange-500" size={48} />
    </div>
  );

  return (
    <div className="p-8 max-w-[1600px] mx-auto min-h-screen bg-[#FAFAFA] pb-20">
      
      {/* HEADER */}
      <div className="mb-12">
        <h1 className="text-6xl font-black text-gray-900 uppercase italic tracking-tighter flex items-center gap-4">
          <ShieldCheck size={56} className="text-orange-500" /> Staff Manager
        </h1>
        <p className="text-[11px] font-black text-gray-400 uppercase tracking-[0.4em] mt-3 italic">Permission Matrix & Access Provisioning</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* 🚀 FORM: REGISTER NEW STAFF */}
        <div className="lg:col-span-4 bg-white p-10 rounded-[56px] border border-gray-100 shadow-2xl sticky top-10">
          <div className="flex items-center gap-3 mb-10 border-b border-gray-50 pb-6">
            <div className="bg-orange-500 p-3 rounded-2xl text-white shadow-lg shadow-orange-100">
              <UserPlus size={24} />
            </div>
            <h3 className="text-2xl font-black uppercase italic tracking-tighter">New Access</h3>
          </div>

          <form onSubmit={handleAddUser} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Full Identity Name</label>
              <input 
                required className="w-full bg-gray-50 p-5 rounded-3xl font-black uppercase text-xs outline-none border-2 border-transparent focus:border-orange-100 transition-all"
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                placeholder="E.G. AMAN GUPTA"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2 flex items-center gap-2"><Fingerprint size={12}/> Login Username</label>
              <input 
                required className="w-full bg-gray-50 p-5 rounded-3xl font-black text-xs outline-none border-2 border-transparent focus:border-orange-100 transition-all lowercase"
                value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})}
                placeholder="e.g. aman_studio"
              />
            </div>

            {/* ROLE SELECTION GRID */}
            <div className="py-4">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2 mb-4 block">Assign Capability Roles</label>
              <div className="grid grid-cols-1 gap-2 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {ROLES_LIST.map(role => {
                  const isSelected = selectedRoles.includes(role.id);
                  return (
                    <div 
                      key={role.id} 
                      onClick={() => toggleRole(role.id)}
                      className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-center justify-between group
                        ${isSelected ? 'bg-orange-500 border-orange-500 shadow-lg shadow-orange-100' : 'bg-gray-50/50 border-gray-100 hover:border-orange-200'}`}
                    >
                      <div>
                        <p className={`text-[10px] font-black uppercase ${isSelected ? 'text-white' : 'text-gray-900'}`}>{role.label}</p>
                        <p className={`text-[8px] font-bold uppercase ${isSelected ? 'text-orange-200' : 'text-gray-400'}`}>{role.desc}</p>
                      </div>
                      {isSelected ? <CheckCircle2 size={18} className="text-white" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-200 group-hover:border-orange-300" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              disabled={submitting}
              className="w-full bg-gray-900 text-white py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-widest hover:bg-orange-600 transition-all shadow-2xl active:scale-95 disabled:opacity-30"
            >
              {submitting ? <Loader2 className="animate-spin" size={20} /> : "Initialize Access"}
            </button>
          </form>
        </div>

        {/* 🚀 TABLE: STAFF REGISTRY */}
        <div className="lg:col-span-8 bg-white rounded-[64px] border border-gray-100 shadow-2xl overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-900 text-white text-[10px] font-black uppercase tracking-[0.2em]">
              <tr>
                <th className="px-10 py-8">Staff Identity</th>
                <th className="px-10 py-8">Assigned Clearances</th>
                <th className="px-10 py-8 text-right">Revoke</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {staff.map((s) => (
                <tr key={s.id} className="group hover:bg-orange-50/30 transition-all">
                  <td className="px-10 py-8 flex items-center gap-5">
                    <div className="w-14 h-14 bg-gray-100 text-gray-900 rounded-[20px] flex items-center justify-center font-black text-xl italic group-hover:bg-orange-500 group-hover:text-white transition-all shadow-sm">
                      {s.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-black text-gray-900 uppercase text-lg italic tracking-tighter leading-none">{s.name}</p>
                      <p className="text-[10px] font-bold text-gray-400 font-mono mt-1 italic">@{s.username}</p>
                    </div>
                  </td>
                  
                  <td className="px-10 py-8">
                    <div className="flex flex-wrap gap-2">
                      {s.role.split(',').map(role => (
                        <span key={role} className="bg-gray-900 text-orange-400 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest italic shadow-sm">
                          {role.replace('_', ' ')}
                        </span>
                      ))}
                    </div>
                  </td>

                  <td className="px-10 py-8 text-right">
                    {s.username !== 'admin' ? (
                      <button 
                        onClick={() => handleDelete(s.id)}
                        className="p-4 text-gray-300 hover:text-white hover:bg-rose-500 rounded-2xl transition-all active:scale-90"
                      >
                        <Trash2 size={20} />
                      </button>
                    ) : (
                      <div className="p-4 text-emerald-500"><Lock size={20}/></div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {staff.length === 0 && (
             <div className="p-40 text-center flex flex-col items-center opacity-10">
                <UserIcon size={80} className="mb-4" />
                <p className="text-xl font-black uppercase tracking-[0.5em]">Registry Empty</p>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StaffManagementPage;