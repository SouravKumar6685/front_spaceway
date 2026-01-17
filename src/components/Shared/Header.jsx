import React, { useState, useEffect } from 'react';
import { 
  Bell, Settings, User, LogOut, Shield, 
  Clock, AlertCircle, CheckCircle2, Calendar,
  X, ExternalLink
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

const Header = () => {
  const { user, logout } = useAuth();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notifications, setNotifications] = useState([]);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMarkingRead, setIsMarkingRead] = useState(false);

  // 🕒 1. Live Real-time Timer
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // 🔔 2. Fetch Notifications - UPDATED for your user structure
  const fetchNotifications = async () => {
    if (!user?.role) return;
    
    try {
      
      const rolesString = user.role; 
      
      // API call to your notification endpoint
      const res = await api.get(`/products/notifications/${rolesString}`);
      
      // Sort by newest first
      const sortedNotifs = res.data.sort((a, b) => 
        new Date(b.created_at) - new Date(a.created_at)
      );
      
      setNotifications(sortedNotifs);
      
      // Calculate unread count
      const unread = sortedNotifs.filter(n => !n.is_read).length;
      setUnreadCount(unread);
      
      // Play notification sound if new unread notifications
      if (unread > 0 && unread !== unreadCount) {
        playNotificationSound();
      }
    } catch (err) {
      console.error("❌ Notification fetch failed:", err);
    }
  };

  // 🔊 Notification sound
  const playNotificationSound = () => {
    try {
      // Create a simple notification sound using Web Audio API
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      oscillator.frequency.value = 800;
      oscillator.type = 'sine';
      
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (e) {
      console.log("Audio error:", e);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll every 15 seconds for new notifications
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [user]);

  // ✅ 3. Mark Notification as Read
  const markAsRead = async (notificationId) => {
    try {
      await api.put(`/products/notifications/${notificationId}/read`);
      
      // Update local state
      setNotifications(prev => prev.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      ));
      
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error("❌ Mark as read failed:", err);
    }
  };

  // ✅ 4. Mark All as Read
  const markAllAsRead = async () => {
    setIsMarkingRead(true);
    try {
      const unreadNotifs = notifications.filter(n => !n.is_read);
      await Promise.all(
        unreadNotifs.map(n => 
          api.put(`/products/notifications/${n.id}/read`)
        )
      );
      
      // Update all to read
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("❌ Mark all as read failed:", err);
    } finally {
      setIsMarkingRead(false);
    }
  };

  // 🗑️ 5. Delete Notification
  const deleteNotification = async (notificationId, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/products/notifications/${notificationId}`);
      setNotifications(prev => prev.filter(n => n.id !== notificationId));
      
      // Update unread count if notification was unread
      const wasUnread = notifications.find(n => n.id === notificationId)?.is_read === false;
      if (wasUnread) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("❌ Delete notification failed:", err);
    }
  };

  // 🗑️ 6. Clear All Notifications
  const clearAllNotifications = async () => {
    if (window.confirm("Clear all notifications?")) {
      try {
        await api.post(`/products/notifications/clear-all/${user.role}`);
        setNotifications([]);
        setUnreadCount(0);
      } catch (err) {
        console.error("❌ Clear all notifications failed:", err);
      }
    }
  };

  // 🎨 7. Get Notification Icon based on type
  const getNotificationIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'urgent':
        return <AlertCircle size={16} className="text-rose-500" />;
      case 'success':
        return <CheckCircle2 size={16} className="text-emerald-500" />;
      case 'info':
        return <Shield size={16} className="text-blue-500" />;
      default:
        return <Bell size={16} className="text-gray-500" />;
    }
  };

  // 🎨 8. Get Notification Badge Color
  const getNotificationBadgeColor = (type) => {
    switch (type?.toLowerCase()) {
      case 'urgent':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      case 'success':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'info':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // 🔠 9. Get Initials
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length > 1) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0][0].toUpperCase();
  };

  // 🗓️ 10. Format Last Login - IMPROVED
  const formatLastLogin = () => {
    // Check if user has last_login in localStorage or from AuthContext
    const lastLoginFromStorage = localStorage.getItem('last_login');
    const loginDate = user?.last_login || lastLoginFromStorage || new Date().toISOString();
    const loginDateObj = new Date(loginDate);
    const now = new Date();
    const diffMs = now - loginDateObj;
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    // Smart formatting based on time difference
    if (diffMins < 1) {
      return "Just now";
    } else if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return loginDateObj.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });
    }
  };

  // 📅 11. Format Full Date for Tooltip
  const formatFullDate = (dateString) => {
    if (!dateString) return "Date Unknown";
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Invalid Date";
    return date.toLocaleString('en-GB', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // 📍 12. Handle Notification Click (Mark as read + navigate)
  const handleNotificationClick = (notification) => {
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
    
    // Navigate to related product if applicable
    if (notification.product_id && notification.product_id !== "SYSTEM") {
      window.location.href = `/catalog/${notification.product_id}`;
    }
  };

  // Check if user has ADMIN role
  const isAdmin = user?.role?.includes('ADMIN');
  const userRoles = user?.role ? user.role.split(',') : [];

  return (
    <header className="h-20 bg-white border-b border-gray-100 flex items-center justify-between px-8 sticky top-0 z-50 shadow-sm">
      
      {/* LEFT: System Status */}
      <div className="flex items-center gap-3">
        <div className="h-2.5 w-2.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 italic">
          Needleman OS / <span className="text-gray-900">Encrypted Terminal</span>
        </span>
      </div>

      {/* RIGHT: Actions & User Meta */}
      <div className="flex items-center gap-6">
        
        {/* 🔔 Bell / Notifications */}
        <div className="relative">
          <button 
            onClick={() => { 
              setIsNotifOpen(!isNotifOpen); 
              setIsSettingsOpen(false);
              // Mark all as read when opening
              if (!isNotifOpen && unreadCount > 0) {
                markAllAsRead();
              }
            }}
            className={`p-3 rounded-2xl transition-all relative group ${
              isNotifOpen 
                ? 'bg-orange-50 text-orange-600 border border-orange-100' 
                : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
            }`}
          >
            <Bell size={20} className="group-hover:scale-110 transition-transform" />
            
            {/* Unread Badge */}
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-2 border-white text-white text-[10px] font-black flex items-center justify-center animate-pulse">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-96 bg-white border border-gray-200 shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              {/* Header */}
              <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white flex justify-between items-center">
                <div>
                  <div className="font-black text-xs uppercase tracking-widest text-gray-500">Security Alerts</div>
                  <div className="text-[10px] text-gray-400 mt-0.5">
                    {notifications.length} notifications • {unreadCount} unread
                  </div>
                </div>
                <div className="flex gap-2">
                  {unreadCount > 0 && (
                    <button 
                      onClick={markAllAsRead}
                      disabled={isMarkingRead}
                      className="text-[10px] px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold uppercase tracking-tight transition-colors disabled:opacity-50"
                    >
                      {isMarkingRead ? '...' : 'Mark All Read'}
                    </button>
                  )}
                  <button 
                    onClick={clearAllNotifications}
                    className="text-[10px] px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl font-bold uppercase tracking-tight transition-colors"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Notifications List */}
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {notifications.length > 0 ? (
                  notifications.map((notification) => (
                    <div 
                      key={notification.id} 
                      onClick={() => handleNotificationClick(notification)}
                      className={`p-4 border-b border-gray-50 hover:bg-gray-50 transition-all cursor-pointer group relative ${
                        !notification.is_read ? 'bg-blue-50/50' : ''
                      }`}
                    >
                      {/* Unread Indicator */}
                      {!notification.is_read && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
                      )}

                      <div className="flex gap-3">
                        {/* Icon */}
                        <div className="mt-0.5">
                          {getNotificationIcon(notification.type)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-bold text-gray-900 leading-tight pr-6">
                              {notification.text}
                            </p>
                            <button
                              onClick={(e) => deleteNotification(notification.id, e)}
                              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 rounded-lg transition-opacity absolute right-3 top-3"
                            >
                              <X size={14} className="text-gray-400" />
                            </button>
                          </div>
                          
                          <div className="flex items-center gap-3 mt-2">
                            {/* Badge */}
                            <span className={`text-[9px] px-2 py-1 rounded-full font-black uppercase tracking-tighter border ${getNotificationBadgeColor(notification.type)}`}>
                              {notification.type || 'info'}
                            </span>
                            
                            {/* Time */}
                            <span className="text-[10px] text-gray-500 font-medium">
                              {notification.created_at && !isNaN(new Date(notification.created_at).getTime()) 
                                ? new Date(notification.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                                : '--:--'}
                            </span>
                            
                            {/* Product Link */}
                            {notification.product_id && notification.product_id !== "SYSTEM" && (
                              <span className="text-[10px] text-blue-600 font-bold flex items-center gap-1">
                                <ExternalLink size={10} />
                                {notification.product_id}
                              </span>
                            )}
                          </div>
                          
                          {/* Action by */}
                          {notification.action_performed_by && (
                            <div className="text-[10px] text-gray-400 mt-2">
                              Action by: <span className="font-bold">{notification.action_performed_by}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-10 text-center">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Bell size={24} className="text-gray-300" />
                    </div>
                    <div className="text-gray-300 text-[10px] font-black uppercase tracking-widest">
                      No Alerts • Terminal Idle
                    </div>
                    <div className="text-[9px] text-gray-400 mt-1">
                      You'll be notified when something happens
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-3 border-t border-gray-100 bg-gray-50/50 text-center">
                <button 
                  onClick={fetchNotifications}
                  className="text-[10px] text-gray-500 hover:text-gray-700 font-bold uppercase tracking-widest"
                >
                  ⟳ Refresh Notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ⚙️ Settings Gear */}
        <div className="relative">
          <button 
            onClick={() => { setIsSettingsOpen(!isSettingsOpen); setIsNotifOpen(false); }}
            className={`p-3 rounded-2xl transition-all ${
              isSettingsOpen 
                ? 'bg-gray-900 text-white shadow-lg' 
                : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
            }`}
          >
            <Settings size={20} className={isSettingsOpen ? "animate-spin-slow" : ""} />
          </button>

          {isSettingsOpen && (
            <div className="absolute right-0 mt-2 w-64 bg-white border border-gray-200 shadow-2xl rounded-2xl p-3 animate-in fade-in slide-in-from-top-2 duration-200 z-40">
              {/* User Info Section */}
              <div className="px-4 py-3 mb-2 bg-gradient-to-r from-gray-50 to-white rounded-xl">
                <div className="text-xs font-black text-gray-900 uppercase mb-1">
                  {user?.name || 'Authorized Staff'}
                </div>
                <div className="flex items-center gap-2">
                  <Shield size={12} className="text-emerald-500" />
                  <span className="text-[10px] text-gray-500 font-bold uppercase">
                    {user?.role?.split(',').join(', ')}
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl transition-all text-gray-600 group">
                  <User size={16} /> 
                  <span className="text-xs font-bold">Profile Settings</span>
                </button>
                
                <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 rounded-xl transition-all text-gray-600 group">
                  <Shield size={16} /> 
                  <span className="text-xs font-bold">Security</span>
                </button>
                
                <div className="h-px bg-gray-100 my-2"></div>
                
                <button 
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-rose-50 rounded-xl transition-all text-rose-600 group"
                >
                  <LogOut size={16} className="group-hover:translate-x-1 transition-transform" /> 
                  <span className="text-xs font-bold">Logout Session</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* 🚀 USER INFO STACK - ENHANCED */}
        <div className="flex items-center gap-5 pl-6 border-l border-gray-100">
          <div className="flex flex-col text-right">
            {/* User Full Name */}
            <span className="text-sm font-black text-gray-900 uppercase italic tracking-tighter leading-none mb-1">
              {user?.name || 'Authorized Staff'}
            </span>
            
            {/* Real-time Clock */}
            <div className="flex items-center justify-end gap-1.5 text-[11px] font-black text-orange-500">
              <Clock size={12} className="animate-pulse" />
              <span className="tabular-nums">
                {currentTime.toLocaleTimeString('en-GB', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  second: '2-digit' 
                })}
              </span>
              <span className="text-[9px] text-gray-400 font-normal">
                {currentTime.toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short'
                })}
              </span>
            </div>

            {/* Last Login Info - ENHANCED */}
            <div className="flex items-center justify-end gap-1.5 text-[8px] font-black text-gray-400 uppercase tracking-widest mt-0.5 group relative">
              <Calendar size={8} />
              <span className="text-gray-400">Last:</span>
              <span className="text-gray-600" title={formatFullDate(user?.last_login || localStorage.getItem('last_login') || new Date().toISOString())}>
                {formatLastLogin()}
              </span>
              
              {/* Tooltip with full date */}
              <div className="absolute bottom-full right-0 mb-2 px-3 py-2 bg-gray-900 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-xl">
                {formatFullDate(user?.last_login || localStorage.getItem('last_login') || new Date().toISOString())}
                <div className="absolute -bottom-1 right-4 w-2 h-2 bg-gray-900 transform rotate-45"></div>
              </div>
            </div>
          </div>

          {/* Logo / Initials Avatar */}
          <div 
            className="relative w-14 h-14 bg-gradient-to-br from-gray-900 to-black rounded-[22px] flex items-center justify-center text-orange-500 shadow-xl shadow-gray-200 font-black text-xl italic border-2 border-white group hover:scale-105 transition-all cursor-pointer overflow-hidden"
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
          >
            {/* Avatar Background Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_30%,_#ffffff,_transparent_50%)]"></div>
            
            {/* Initials */}
            <span className="relative z-10">{getInitials(user?.name)}</span>
            
            {/* Online Status */}
            <div className="absolute bottom-1 right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white shadow-lg"></div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;