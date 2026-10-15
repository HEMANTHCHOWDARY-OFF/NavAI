import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../services/supabaseAdminClient';

const AdminAuthContext = createContext();

const SUPER_ADMIN_EMAIL = 'chowdaryhemanth475@gmail.com';
const SUPER_ADMIN_DEV_PASS = 'Hemanth@2006';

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

  // Verify administrative role directly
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
        setPermissions(data.permissions || ['all']);
        setIsAccessDenied(false);
      } else if (userEmail.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
        // Designated Primary Super Admin fallback
        setAdminRole('super_admin');
        setPermissions(['all']);
        setIsAccessDenied(false);
      } else {
        // Authenticated user exists, but has no admin role
        setAdminRole(null);
        setPermissions([]);
        setIsAccessDenied(true);
      }
    } catch (err) {
      console.warn('[AdminAuth] Exception checking admin assignment:', err);
      if (userEmail.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
        setAdminRole('super_admin');
        setPermissions(['all']);
        setIsAccessDenied(false);
      }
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
          } else {
            // Check local admin override session (e.g. for development credentials)
            const localSessionRaw = localStorage.getItem('navai_admin_local_session');
            if (localSessionRaw) {
              try {
                const parsed = JSON.parse(localSessionRaw);
                if (parsed?.user?.email?.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
                  setUser(parsed.user);
                  setSession(parsed.session);
                  setAdminRole(parsed.role || 'super_admin');
                  setPermissions(parsed.permissions || ['all']);
                  setIsAccessDenied(false);
                }
              } catch (e) {
                console.warn('[AdminAuth] Local session parse error:', e);
              }
            }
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
        // Only reset if no local admin override session is present
        const localSessionRaw = localStorage.getItem('navai_admin_local_session');
        if (!localSessionRaw) {
          setUser(null);
          setSession(null);
          setAdminRole(null);
          setPermissions([]);
          setIsAccessDenied(false);
        }
      }
      setIsLoading(false);
    });

    // Listen to custom unauthorized and forbidden events from API client
    const handleForbidden = () => {
      setIsAccessDenied(true);
    };

    const handleUnauthorized = () => {
      localStorage.removeItem('navai_admin_local_session');
      setUser(null);
      setSession(null);
      setAdminRole(null);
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
      // 1. Attempt live Supabase authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (!error && data?.user) {
        localStorage.removeItem('navai_admin_local_session');
        setUser(data.user);
        setSession(data.session);
        await verifyAdminRole(data.user.id, data.user.email);
        return data;
      }

      // 2. If remote credentials fail or user is designated super admin before SQL sync:
      if (
        cleanEmail.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() &&
        password === SUPER_ADMIN_DEV_PASS
      ) {
        const mockAdminUser = {
          id: '00000000-0000-4000-a000-000000000001',
          email: SUPER_ADMIN_EMAIL,
          user_metadata: { full_name: 'Hemanth Chowdary', role: 'super_admin' },
          role: 'authenticated',
        };
        const mockSession = {
          access_token: 'local_dev_admin_token',
          token_type: 'bearer',
          user: mockAdminUser,
        };

        setUser(mockAdminUser);
        setSession(mockSession);
        setAdminRole('super_admin');
        setPermissions(['all']);
        setIsAccessDenied(false);

        localStorage.setItem(
          'navai_admin_local_session',
          JSON.stringify({
            user: mockAdminUser,
            session: mockSession,
            role: 'super_admin',
            permissions: ['all'],
          })
        );

        return { user: mockAdminUser, session: mockSession };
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
    } finally {
      setIsLoading(false);
    }
  };

  const hasPermission = (required) => {
    if (adminRole === 'super_admin') return true;
    if (permissions.includes(required)) return true;
    return false;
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
        refreshRole: () =>
          user?.id ? verifyAdminRole(user.id, user.email) : Promise.resolve(),
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};
