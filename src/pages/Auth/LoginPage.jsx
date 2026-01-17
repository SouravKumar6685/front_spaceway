import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { LogIn, ShieldCheck, Loader2 } from 'lucide-react';
import api from '../../api/axios';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, user } = useAuth();
  const navigate = useNavigate();

  // Role-based Auto Redirect logic
  const handleRedirection = (userData) => {
    if (userData.role === 'ADMIN') {
      navigate('/admin/staff'); // Admin seedha staff management pe jayega
    } else {
      navigate('/dashboard'); // Baki sab dashboard pe jayenge
    }
  };

  // Agar user pehle se logged in hai
  useEffect(() => {
    if (user) {
      handleRedirection(user);
    }
  }, [user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase();
    
    if (!cleanUsername) return alert("Bhai, username dalo!");

    setLoading(true);
    try {
      const response = await api.post('/login', { username: cleanUsername });
      
      if (response.data) {
        login(response.data);
        handleRedirection(response.data); // Yahan role check ho raha hai
      }
    } catch (err) {
      const errorMessage = err.response?.data?.detail || "Connection Failed!";
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-gray-50 font-sans">
      <div className="bg-white p-12 rounded-[48px] shadow-2xl w-full max-w-md border border-gray-100 text-center animate-in fade-in zoom-in duration-500">
        <div className="bg-orange-50 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 text-[#D97706] shadow-inner">
          <ShieldCheck size={40} />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2 uppercase italic tracking-tighter">Catalog OS</h1>
        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-10">Admin & Staff Portal</p>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <input 
            type="text" 
            placeholder="Username (e.g. admin)..."
            className="w-full bg-gray-50 border-b-2 border-gray-100 py-5 px-6 outline-none focus:border-[#D97706] font-bold text-center rounded-t-2xl transition-all"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
          <button 
            disabled={loading}
            className="w-full bg-gray-900 text-white py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : <LogIn size={20} />}
            {loading ? 'VERIFYING...' : 'ENTER SYSTEM'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;