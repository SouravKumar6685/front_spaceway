import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Constants for localStorage keys
  const STORAGE_KEYS = {
    USER: 'needleman_user',
    TOKEN: 'needleman_token',
    LAST_LOGIN: 'needleman_last_login',
    SESSION_START: 'needleman_session_start',
    EXPIRY: 'needleman_token_expiry'
  };

  // Initialize authentication state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // Check for existing user session
        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
        const tokenExpiry = localStorage.getItem(STORAGE_KEYS.EXPIRY);

        // Check if token has expired
        if (tokenExpiry && new Date(tokenExpiry) < new Date()) {
          console.warn('Token expired, clearing session');
          logout();
          return;
        }

        if (savedUser && token) {
          const parsedUser = JSON.parse(savedUser);
          
          // Enhance user object with additional data
          const enhancedUser = {
            ...parsedUser,
            // Ensure roles is a string (comma-separated)
            role: parsedUser.role || parsedUser.roles?.join(',') || 'USER',
            // Get last login from storage or use current time
            last_login: parsedUser.last_login || localStorage.getItem(STORAGE_KEYS.LAST_LOGIN) || new Date().toISOString()
          };

          setUser(enhancedUser);
          
          // Set session start time if not already set
          if (!localStorage.getItem(STORAGE_KEYS.SESSION_START)) {
            localStorage.setItem(STORAGE_KEYS.SESSION_START, new Date().toISOString());
          }
        } else {
          // No valid session found
          setUser(null);
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
        // Clear corrupted data
        Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
        setUser(null);
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };

    initializeAuth();
  }, []);

  // Auto-logout on token expiry
  useEffect(() => {
    const checkTokenExpiry = () => {
      const expiry = localStorage.getItem(STORAGE_KEYS.EXPIRY);
      if (expiry && new Date(expiry) < new Date()) {
        console.log('Token expired, logging out');
        logout();
      }
    };

    // Check every minute
    const interval = setInterval(checkTokenExpiry, 60000);
    return () => clearInterval(interval);
  }, []);

  // Login function with enhanced user data
  const login = useCallback((userData, token, expiresIn = 24) => {
    try {
      // Calculate token expiry (default 24 hours)
      const expiryDate = new Date();
      expiryDate.setHours(expiryDate.getHours() + expiresIn);

      // Prepare user object
      const enhancedUser = {
        ...userData,
        role: userData.role || userData.roles?.join(',') || 'USER',
        last_login: new Date().toISOString(),
        created_at: userData.created_at || new Date().toISOString(),
        permissions: userData.permissions || [],
        // Ensure name exists
        name: userData.name || userData.username || 'Anonymous User'
      };

      // Store data
      setUser(enhancedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(enhancedUser));
      localStorage.setItem(STORAGE_KEYS.TOKEN, token);
      localStorage.setItem(STORAGE_KEYS.LAST_LOGIN, enhancedUser.last_login);
      localStorage.setItem(STORAGE_KEYS.SESSION_START, new Date().toISOString());
      localStorage.setItem(STORAGE_KEYS.EXPIRY, expiryDate.toISOString());

      // Broadcast login event for other tabs
      window.dispatchEvent(new Event('storage'));

      return enhancedUser;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    try {
      // Clear all auth-related data
      Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
      
      // Clear user state
      setUser(null);
      
      // Broadcast logout event for other tabs
      window.dispatchEvent(new Event('storage'));
      
      // Optional: Redirect to login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  // Check if user has specific role
  const hasRole = useCallback((role) => {
    if (!user || !user.role) return false;
    const userRoles = user.role.split(',').map(r => r.trim());
    return userRoles.includes(role.toUpperCase());
  }, [user]);

  // Check if user has any of the specified roles
  const hasAnyRole = useCallback((roles) => {
    if (!user || !user.role) return false;
    const userRoles = user.role.split(',').map(r => r.trim());
    return roles.some(role => userRoles.includes(role.toUpperCase()));
  }, [user]);

  // Check if user has permission
  const hasPermission = useCallback((permission) => {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(permission);
  }, [user]);

  // Get user's current token
  const getToken = useCallback(() => {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  }, []);

  // Update user profile
  const updateUser = useCallback((updates) => {
    try {
      if (!user) throw new Error('No user logged in');
      
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      
      return updatedUser;
    } catch (error) {
      console.error('Update user error:', error);
      throw error;
    }
  }, [user]);

  // Get session duration
  const getSessionDuration = useCallback(() => {
    const sessionStart = localStorage.getItem(STORAGE_KEYS.SESSION_START);
    if (!sessionStart) return 0;
    
    const startTime = new Date(sessionStart);
    const currentTime = new Date();
    return Math.floor((currentTime - startTime) / 1000); // seconds
  }, []);

  // Clear session (soft logout - keep user data)
  const clearSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
    localStorage.removeItem(STORAGE_KEYS.EXPIRY);
    setUser(null);
  }, []);

  // Check if session is valid
  const isValidSession = useCallback(() => {
    const token = localStorage.getItem(STORAGE_KEYS.TOKEN);
    const expiry = localStorage.getItem(STORAGE_KEYS.EXPIRY);
    
    if (!token || !expiry) return false;
    
    return new Date(expiry) > new Date();
  }, []);

  // Sync auth state across tabs
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === STORAGE_KEYS.USER || e.key === null) {
        const savedUser = localStorage.getItem(STORAGE_KEYS.USER);
        if (savedUser) {
          setUser(JSON.parse(savedUser));
        } else {
          setUser(null);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Provide context value
  const contextValue = {
    user,
    loading,
    isInitialized,
    login,
    logout,
    hasRole,
    hasAnyRole,
    hasPermission,
    getToken,
    updateUser,
    getSessionDuration,
    clearSession,
    isValidSession
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Higher Order Component for protected routes
export const withAuth = (Component) => {
  return function WithAuthComponent(props) {
    const { user, loading } = useAuth();
    
    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      );
    }
    
    return <Component {...props} />;
  };
};