import React, { useState, useEffect } from 'react';
import { Shield, User, Save, Loader2, X, Check } from 'lucide-react';
import api from '../../api/axios';
import { toast } from 'react-hot-toast';

const AccessControlPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);

  const availableRoles = [
    "ADMIN", "PRODUCT_MASTER", "ZONE_MASTER", "PHOTOGRAPHER", "LISTING_EXPERT", "REVIEWER"
  ];

  const fetchUsers = async () => {
    try {
      const res = await api.get('/api/users'); // Backend endpoint to get all staff
      setUsers(res.data);
    } catch (err) { toast.error("Users load nahi huye!"); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchUsers(); }, []);

  const toggleRole = async (userId, role) => {
    const targetUser = users.find(u => u.id === userId);
    let rolesArray = targetUser.role ? targetUser.role.split(',') : [];
    
    if (rolesArray.includes(role)) {
      rolesArray = rolesArray.filter(r => r !== role);
    } else {
      rolesArray.push(role);
    }

    const newRolesString = rolesArray.join(',');
    setUpdating(userId);

    try {
      await api.put(`/api/users/${userId}/roles`, { role: newRolesString });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRolesString } : u));
      toast.success("Access Updated!");
    } catch (err) {
      toast.error("Update failed!");
    } finally {
      setUpdating(null);
    }
  };

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-orange-500 mb-4" size={48} />
      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Loading Security Registry...</span>
    </div>
  );

  return (
    <div className="p-8 max-w-6xl mx-auto font-sans min-h-screen bg-white">
      <div className="mb-12 flex items-center gap-4 border-b border-gray-100 pb-8">
        <div className="p-4 bg-gray-900 rounded-[24px] text-orange-500 shadow-xl">
          <Shield size={32} />
        </div>
        <div>
          <h1 className="text-4xl font-black text-gray-900 uppercase italic tracking-tighter leading-none">Security Center</h1>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2 italic">RBAC Management / Permission Nodes</p>
        </div>
      </div>

      <div className="bg-gray-50/50 rounded-[40px] border border-gray-100 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-900 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <th className="px-8 py-6">Staff Member</th>
              <th className="px-8 py-6">Current Permissions</th>
              <th className="px-8 py-6 text-right">Toggle Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-white transition-all group">
                <td className="px-8 py-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center font-black text-gray-400 border border-gray-100">
                      {u.name?.[0]}
                    </div>
                    <div>
                      <p className="text-sm font-black text-gray-900 uppercase italic">{u.name}</p>
                      <p className="text-[9px] font-bold text-gray-400 font-mono tracking-tighter">@{u.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <div className="flex flex-wrap gap-1.5">
                    {u.role ? u.role.split(',').map(r => (
                      <span key={r} className="text-[8px] font-black bg-gray-900 text-white px-2.5 py-1 rounded-lg uppercase tracking-tight shadow-sm border border-white/10">
                        {r}
                      </span>
                    )) : <span className="text-[8px] font-black text-gray-300 uppercase">No Access Given</span>}
                  </div>
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex flex-wrap justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {availableRoles.map(role => {
                      const hasRole = u.role?.includes(role);
                      return (
                        <button
                          key={role}
                          onClick={() => toggleRole(u.id, role)}
                          disabled={updating === u.id}
                          className={`text-[8px] font-black px-3 py-1.5 rounded-lg uppercase transition-all ${hasRole ? 'bg-rose-50 text-rose-600 border border-rose-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100 hover:bg-emerald-600 hover:text-white'}`}
                        >
                          {hasRole ? `- ${role}` : `+ ${role}`}
                        </button>
                      );
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AccessControlPage;