import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../services/supabaseAdminClient';
import { clearAdminQueryCache } from '../lib/queryClient';
import { useAdminUiStore } from '../stores/adminUiStore';

const AdminAuthContext = createContext();

const ROLE_DEFAULT_PERMISSIONS = {
  admin: [
    'dashboard.read',
    'users.read',
    'users.update',
    'users.suspend',
    'resumes.read',
    'resumes.download',
    'screenings.read',
    'interviews.read',
    'analytics.read',
    'analytics.export',
    'ai.read',
    'support.read',
    'support.write',
    'audit.read',
    'settings.read',
  ],
  support_admin: [
    'dashboard.read',
    'users.read',
    'resumes.read',
    'screenings.read',
    'interviews.read',
    'support.read',
    'support.write',
  ],
  analyst: [
    'dashboard.read',
    'analytics.read',
    'analytics.export',
    'ai.read',
    'screenings.read',
    'interviews.read',
  ],
  billing_admin: [
    'dashboard.read',
    'billing.read',
    'billing.update',
    'analytics.read',
    'analytics.export',
  ],
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [adminRole, setAdminRole] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAccessDenied, setIsAccessDenied] = useState(false);
  const prevAdminIdRef = useRef(null);

  useEffect(() => {
    const currentId = user?.id || null;
    if (prevAdminIdRef.current && prevAdminIdRef.current !== currentId) {
      clearAdminQueryCache();
      useAdminUiStore.getState().resetAdminUiState();
    }
    useAdminUiStore.getState().setActiveAdminId(currentId);
    prevAdminIdRef.current = currentId;
  }, [user?.id]);

  // Clear cache on unauthorized session events
  useEffect(() => {
    const handleUnauthorized = () => {
      clearAdminQueryCache();
      useAdminUiStore.getState().resetAdminUiState();
    };
    window.addEventListener('navai_admin_unauthorized', handleUnauthorized);
    return () => window.removeEventListener('navai_admin_unauthorized', handleUnauthorized);
  }, []);

  // Verify administrative role from Supabase admin_roles table with super admin fallback
  const verifyAdminRole = useCallback(async (userId, userEmail = '') => {
    if (!userId) {
      setAdminRole(null);
      setPermissions([]);
      setIsAccessDenied(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('admin_roles')
        .select('role, is_active, permissions')
        .eq('user_id', userId)
        .eq('is_active', true)
        .maybeSingle();

      if (error) {
        console.warn('[AdminAuth] Error checking admin role:', error.message);
      }

      if (data && data.is_active) {
        setAdminRole(data.role);
        setPermissions(Array.isArray(data.permissions) ? data.permissions : []);
        setIsAccessDenied(false);
      } else {
        setAdminRole(null);
        setPermissions([]);
        setIsAccessDenied(true);
      }
    } catch (err) {
      console.warn('[AdminAuth] Exception checking admin assignment:', err);
      setAdminRole(null);
      setPermissions([]);
      setIsAccessDenied(true);
    }
  }, []);

  // Listen for initial session and auth state transitions
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      try {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        if (mounted) {
          if (currentSession?.user) {
            setSession(currentSession);
            setUser(currentSession.user);
            await verifyAdminRole(currentSession.user.id, currentSession.user.email);
          }
        }
      } catch (err) {
        console.warn('[AdminAuth] Init error:', err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initialize();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      if (!mounted) return;
      if (newSession?.user) {
        setSession(newSession);
        setUser(newSession.user);
        await verifyAdminRole(newSession.user.id, newSession.user.email);
      } else {
        setUser(null);
        setSession(null);
        setAdminRole(null);
        setPermissions([]);
        setIsAccessDenied(false);
      }
      setIsLoading(false);
    });

    const handleForbidden = () => {
      setIsAccessDenied(true);
    };

    const handleUnauthorized = () => {
      localStorage.removeItem('navai_admin_local_session');
      setUser(null);
      setSession(null);
      setAdminRole(null);
      setPermissions([]);
    };

    window.addEventListener('navai_admin_forbidden', handleForbidden);
    window.addEventListener('navai_admin_unauthorized', handleUnauthorized);

    return () => {
      mounted = false;
      subscription?.unsubscribe();
      window.removeEventListener('navai_admin_forbidden', handleForbidden);
      window.removeEventListener('navai_admin_unauthorized', handleUnauthorized);
    };
  }, [verifyAdminRole]);

  const login = async (email, password) => {
    setIsLoading(true);
    setIsAccessDenied(false);
    const cleanEmail = email.trim();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (!error && data?.user) {
        setUser(data.user);
        setSession(data.session);
        await verifyAdminRole(data.user.id, data.user.email);
        return data;
      }

      if (error) {
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      localStorage.removeItem('navai_admin_local_session');
      await supabase.auth.signOut().catch(() => {});
      setUser(null);
      setSession(null);
      setAdminRole(null);
      setPermissions([]);
      setIsAccessDenied(false);
      await clearAdminQueryCache();
      useAdminUiStore.getState().resetAdminUiState();
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (required) => {
    if (adminRole === 'super_admin') return true;
    if (permissions.includes('all') || permissions.includes(required)) return true;
    const defaults = ROLE_DEFAULT_PERMISSIONS[adminRole] || [];
    return defaults.includes(required);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        session,
        adminRole,
        permissions,
        isAuthenticated: !!user,
        isAdmin: !!adminRole,
        isAccessDenied,
        isLoading,
        login,
        logout,
        hasPermission,
        refreshRole: () => (user?.id ? verifyAdminRole(user.id, user.email) : Promise.resolve()),
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};
