import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { supabase } from '../utils/supabaseClient';
import { profileService } from '../services/profileService';
import { careerMetricsService } from '../services/careerMetricsService';
import { creditService } from '../services/creditService';
import {
  claimSingleDeviceSession,
  sendSessionHeartbeat,
  releaseSingleDeviceSession,
  clearStoredSessionId,
  getSessionHeaders,
} from '../services/deviceSessionService';
import { clearAllUserQueryCache } from '../lib/queryClient';
import { useUIStateStore } from '../stores/uiStateStore';


export const AuthContext = createContext();

export const DEMO_USER = {
  id: 'demo-guest-user',
  email: 'demo@navai.app',
  name: 'Demo Explorer',
  role: 'Job Seeker',
  avatarUrl: null,
  location: 'San Francisco, CA',
  linkedin: 'https://linkedin.com',
  github: 'https://github.com',
  onboarding_completed: true,
  onboardingCompleted: true,
  career_stage: 'Job Seeker',
  careerStage: 'Job Seeker',
  target_role: 'Full Stack Engineer',
  targetRole: 'Full Stack Engineer',
  experience_level: 'Mid Level',
  experienceLevel: 'Mid Level',
  career_goals: ['Skill Development', 'Career Advancement'],
  careerGoals: ['Skill Development', 'Career Advancement'],
  referral_source: 'Demo Access',
  referralSource: 'Demo Access',
  isDemo: true,
  user_metadata: {
    name: 'Demo Explorer',
    role: 'Job Seeker',
    onboarding_completed: true,
    career_stage: 'Job Seeker',
    target_role: 'Full Stack Engineer',
    experience_level: 'Mid Level',
    career_goals: ['Skill Development', 'Career Advancement'],
  },
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [authEvent, setAuthEvent] = useState(null);
  const [session, setSession] = useState(null);
  const [blockedSessionInfo, setBlockedSessionInfo] = useState(null);
  const manualAuthFlowRef = useRef(false);
  const lastVisibilityHeartbeatRef = useRef(0);
  const prevUserIdRef = useRef(null);

  // Isolate TanStack Query cache & Zustand UI state per authenticated user ID
  useEffect(() => {
    const currentId = user?.id || null;
    if (prevUserIdRef.current && prevUserIdRef.current !== currentId) {
      clearAllUserQueryCache();
      useUIStateStore.getState().resetUserScopedState();
    }
    useUIStateStore.getState().setActiveUserId(currentId);
    prevUserIdRef.current = currentId;
  }, [user?.id]);

  const apiUrl = 'http://localhost:5000';
  const api = axios.create({
    baseURL: apiUrl,
  });

  // Helper to format Supabase user object into the structure expected by NavAI components
  const formatUser = (sbUser) => {
    if (!sbUser) return null;
    const meta = sbUser.user_metadata || {};
    const onboardingDone = !!(meta.onboarding_completed ?? meta.onboardingCompleted);

    const goals = Array.isArray(meta.career_goals)
      ? meta.career_goals
      : (Array.isArray(meta.careerGoals)
        ? meta.careerGoals
        : (meta.primaryGoal ? [meta.primaryGoal] : []));

    return {
      id: sbUser.id,
      email: sbUser.email,
      name:
        meta.name ||
        meta.full_name ||
        sbUser.email?.split('@')[0] ||
        'User',
      role: meta.role || 'Job Seeker',
      avatarUrl: meta.avatar_url || null,
      location: meta.location || '',
      linkedin: meta.linkedin || '',
      github: meta.github || '',

      // Canonical database fields (snake_case)
      onboarding_completed: onboardingDone,
      referral_source: meta.referral_source || meta.referralSource || null,
      career_stage: meta.career_stage || meta.careerStage || null,
      career_goals: goals,
      target_role: meta.target_role || meta.targetRole || null,
      experience_level: meta.experience_level || meta.experienceLevel || null,

      // Backward-compatible camelCase aliases
      onboardingCompleted: onboardingDone,
      referralSource: meta.referral_source || meta.referralSource || null,
      careerStage: meta.career_stage || meta.careerStage || null,
      careerGoals: goals,
      targetRole: meta.target_role || meta.targetRole || null,
      experienceLevel: meta.experience_level || meta.experienceLevel || null,
      primaryGoal: goals[0] || meta.primaryGoal || null,

      ...sbUser,
    };
  };

  // Real-time Supabase Auth state listener and multi-tab synchronization
  useEffect(() => {
    let mounted = true;

    // 1. Initial session load
    const initializeAuth = async () => {
      try {
        // Check for stored demo user first so demo sessions persist across refreshes without Supabase lookup
        const storedUser = localStorage.getItem('navai_user');
        const storedAccessToken = localStorage.getItem('navai_access_token');
        const storedRefreshToken = localStorage.getItem('navai_refresh_token');

        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed?.isDemo && mounted) {
              setUser(parsed);
              setAccessToken(storedAccessToken || 'demo-access-token');
              setRefreshToken(storedRefreshToken || 'demo-refresh-token');
              setIsLoading(false);
              return;
            }
          } catch (e) {
            console.warn('Error reading stored user', e);
          }
        }

        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Supabase getSession error:', error.message);
        }

        if (initialSession?.user && mounted) {
          // Check if account is suspended by an administrator
          try {
            const { data: prof } = await supabase
              .from('profiles')
              .select('account_status, suspension_reason')
              .eq('id', initialSession.user.id)
              .maybeSingle();
            if (prof?.account_status === 'suspended') {
              await supabase.auth.signOut().catch(() => {});
              localStorage.removeItem('navai_user');
              localStorage.removeItem('navai_access_token');
              localStorage.removeItem('navai_refresh_token');
              setIsLoading(false);
              return;
            }
          } catch {}

          const claimResult = await claimSingleDeviceSession({
            accessToken: initialSession.access_token,
            userId: initialSession.user.id,
          });

          if (!claimResult.allowed) {
            await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            localStorage.removeItem('navai_user');
            localStorage.removeItem('navai_access_token');
            localStorage.removeItem('navai_refresh_token');
            clearStoredSessionId();
            if (mounted) {
              setBlockedSessionInfo({
                activeSession: claimResult.activeSession,
                email: initialSession.user.email || null,
                pendingCredentials: null,
                pendingAccessToken: initialSession.access_token,
                pendingUser: initialSession.user,
                pendingSession: initialSession,
              });
              setIsLoading(false);
            }
            return;
          }

          const formatted = formatUser(initialSession.user);
          setUser(formatted);
          setSession(initialSession);
          setAccessToken(initialSession.access_token);
          setRefreshToken(initialSession.refresh_token);
          localStorage.setItem('navai_user', JSON.stringify(formatted));
          localStorage.setItem('navai_access_token', initialSession.access_token);
          localStorage.setItem('navai_refresh_token', initialSession.refresh_token || '');
          setIsLoading(false);
          return;
        }

        // Clear stale non-demo localStorage session if Supabase has no active session
        if (storedUser && mounted) {
          localStorage.removeItem('navai_user');
          localStorage.removeItem('navai_access_token');
          localStorage.removeItem('navai_refresh_token');
        }
      } catch (err) {
        console.error('Error initializing auth:', err);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    // 2. Real-time subscription to Supabase auth events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (!mounted) return;
      console.log(`[NavAI Realtime Auth] Event: ${event}`, newSession?.user?.email || 'No user');

      setAuthEvent(event);

      if (manualAuthFlowRef.current && event === 'SIGNED_IN') {
        return;
      }

      setSession(newSession);

      if (newSession?.user) {
        // Check suspension status on auth state changes
        try {
          const { data: prof } = await supabase
            .from('profiles')
            .select('account_status')
            .eq('id', newSession.user.id)
            .maybeSingle();
          if (prof?.account_status === 'suspended') {
            await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            return;
          }
        } catch {}

        if (event === 'SIGNED_IN') {
          const claimResult = await claimSingleDeviceSession({
            accessToken: newSession.access_token,
            userId: newSession.user.id,
          });

          if (!claimResult.allowed) {
            await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
            localStorage.removeItem('navai_user');
            localStorage.removeItem('navai_access_token');
            localStorage.removeItem('navai_refresh_token');
            clearStoredSessionId();
            if (mounted) {
              setUser(null);
              setSession(null);
              setAccessToken(null);
              setRefreshToken(null);
              setBlockedSessionInfo({
                activeSession: claimResult.activeSession,
                email: newSession.user.email || null,
                pendingCredentials: null,
                pendingAccessToken: newSession.access_token,
                pendingUser: newSession.user,
                pendingSession: newSession,
              });
              setIsLoading(false);
            }
            return;
          }
        }

        const formatted = formatUser(newSession.user);
        setUser(formatted);
        setAccessToken(newSession.access_token);
        setRefreshToken(newSession.refresh_token);
        localStorage.setItem('navai_user', JSON.stringify(formatted));
        localStorage.setItem('navai_access_token', newSession.access_token);
        localStorage.setItem('navai_refresh_token', newSession.refresh_token || '');

        // If URL contains OAuth / magic link tokens, clean up URL hash for a clean address bar
        if (window.location.hash && window.location.hash.includes('access_token=')) {
          window.history.replaceState(null, document.title, window.location.pathname + window.location.search);
        }
      } else if (event === 'SIGNED_OUT') {
        creditService.clearLocalCreditCache(prevUserIdRef.current);
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
        localStorage.removeItem('navai_user');
        localStorage.removeItem('navai_access_token');
        localStorage.removeItem('navai_refresh_token');
        clearStoredSessionId();
      }

      setIsLoading(false);
    });

    // 3. Cross-tab synchronization via storage event
    const handleStorageChange = (e) => {
      if (e.key === 'navai_user' || e.key === 'navai_access_token') {
        if (!e.newValue) {
          setUser(null);
          setAccessToken(null);
          setRefreshToken(null);
          setSession(null);
        } else if (e.key === 'navai_user') {
          try {
            setUser(JSON.parse(e.newValue));
          } catch (err) {
            console.error('Failed to parse updated user from storage event:', err);
          }
        }
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      mounted = false;
      subscription?.unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Supabase Signup
  const signUpWithSupabase = async ({ email, password, name, role = 'Job Seeker' }) => {
    manualAuthFlowRef.current = true;
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            full_name: name,
            role,
          },
        },
      });

      if (error) throw error;

      if (data.session?.user) {
        const claimResult = await claimSingleDeviceSession({
          accessToken: data.session.access_token,
          userId: data.session.user.id,
        });

        if (!claimResult.allowed) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          clearStoredSessionId();
          setBlockedSessionInfo({
            activeSession: claimResult.activeSession,
            email,
            pendingCredentials: { email, password },
            pendingAccessToken: null,
            pendingUser: null,
            pendingSession: null,
          });
          const err = new Error(
            claimResult.message ||
              'This account is currently logged in on another device.'
          );
          err.code = 'ACCOUNT_ALREADY_ACTIVE';
          err.activeSession = claimResult.activeSession;
          throw err;
        }

        const formatted = formatUser(data.session.user);
        setBlockedSessionInfo(null);
        setUser(formatted);
        setSession(data.session);
        setAccessToken(data.session.access_token);
        setRefreshToken(data.session.refresh_token);
        localStorage.setItem('navai_user', JSON.stringify(formatted));
        localStorage.setItem('navai_access_token', data.session.access_token);
        localStorage.setItem('navai_refresh_token', data.session.refresh_token || '');
        careerMetricsService.resetMetrics(formatted.id);
        creditService.resetCreditsToFree(formatted.id);
      }

      return data;
    } finally {
      manualAuthFlowRef.current = false;
    }
  };

  // Supabase Login with Email/Password
  const loginWithSupabase = async ({ email, password }) => {
    manualAuthFlowRef.current = true;
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      if (data.session?.user) {
        const claimResult = await claimSingleDeviceSession({
          accessToken: data.session.access_token,
          userId: data.session.user.id,
        });

        if (!claimResult.allowed) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          localStorage.removeItem('navai_user');
          localStorage.removeItem('navai_access_token');
          localStorage.removeItem('navai_refresh_token');
          clearStoredSessionId();
          setBlockedSessionInfo({
            activeSession: claimResult.activeSession,
            email,
            pendingCredentials: { email, password },
            pendingAccessToken: data.session.access_token,
            pendingUser: data.session.user,
            pendingSession: data.session,
          });
          const err = new Error(
            claimResult.message ||
              'This account is currently logged in on another device.'
          );
          err.code = 'ACCOUNT_ALREADY_ACTIVE';
          err.activeSession = claimResult.activeSession;
          throw err;
        }

        const formatted = formatUser(data.session.user);
        setBlockedSessionInfo(null);
        setUser(formatted);
        setSession(data.session);
        setAccessToken(data.session.access_token);
        setRefreshToken(data.session.refresh_token);
        localStorage.setItem('navai_user', JSON.stringify(formatted));
        localStorage.setItem('navai_access_token', data.session.access_token);
        localStorage.setItem('navai_refresh_token', data.session.refresh_token || '');
      }

      return data;
    } finally {
      manualAuthFlowRef.current = false;
    }
  };

  // Supabase Login with Google OAuth
  const loginWithGoogle = async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return data;
  };

  // Supabase Password Reset Email
  const resetPassword = async (email) => {
    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/login',
    });
    if (error) throw error;
    return data;
  };

  // Resend confirmation email
  const resendConfirmationEmail = async (email) => {
    const { data, error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: window.location.origin + '/login',
      },
    });
    if (error) throw error;
    return data;
  };

  // Real-time User Profile Update
  const updateProfile = async (updates) => {
    if (user?.isDemo) {
      const formatted = {
        ...user,
        ...updates,
        user_metadata: { ...(user.user_metadata || {}), ...updates },
      };
      setUser(formatted);
      localStorage.setItem('navai_user', JSON.stringify(formatted));
      return { user: formatted };
    }
    const { data, error } = await supabase.auth.updateUser({
      data: updates,
    });
    if (error) throw error;
    if (data.user) {
      const formatted = formatUser(data.user);
      setUser(formatted);
      localStorage.setItem('navai_user', JSON.stringify(formatted));
    }
    return data;
  };

  // Save Onboarding Questionnaire Data (canonical fields with validation & RLS support)
  const saveOnboardingDetails = async (onboardingPayload) => {
    if (user?.isDemo) {
      const formatted = {
        ...user,
        ...onboardingPayload,
        onboarding_completed: true,
        onboardingCompleted: true,
      };
      setUser(formatted);
      localStorage.setItem('navai_user', JSON.stringify(formatted));
      return { success: true };
    }
    return await profileService.saveOnboardingData({
      user,
      updateProfile,
      data: onboardingPayload,
    });
  };

  // Direct career profile updates from Profile settings (without re-running onboarding)
  const updateCareerProfile = async (careerData) => {
    if (user?.isDemo) {
      const formatted = {
        ...user,
        ...careerData,
      };
      setUser(formatted);
      localStorage.setItem('navai_user', JSON.stringify(formatted));
      return { success: true };
    }
    return await profileService.updateCareerData({
      user,
      updateProfile,
      data: careerData,
    });
  };

  // Legacy refresh token function
  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) {
      logout();
      return null;
    }

    try {
      const response = await api.post('/api/users/refresh', { refreshToken });
      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data;

      setAccessToken(newAccessToken);
      setRefreshToken(newRefreshToken);
      localStorage.setItem('navai_access_token', newAccessToken);
      localStorage.setItem('navai_refresh_token', newRefreshToken);

      return newAccessToken;
    } catch (error) {
      console.error('Refresh token error:', error);
      logout();
      return null;
    }
  }, [refreshToken]);

  // Request interceptor to handle 401 errors
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          const newToken = await refreshAccessToken();
          if (newToken) {
            originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
            return api(originalRequest);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.response.eject(interceptor);
    };
  }, [refreshAccessToken]);

  // Set axios default header when access token changes
  useEffect(() => {
    if (accessToken) {
      const headers = getSessionHeaders(accessToken);
      api.defaults.headers.common['Authorization'] = headers.Authorization;
      api.defaults.headers.common['X-NavAI-Device-Id'] = headers['X-NavAI-Device-Id'];
      if (headers['X-NavAI-Session-Id']) {
        api.defaults.headers.common['X-NavAI-Session-Id'] = headers['X-NavAI-Session-Id'];
      }
    } else {
      delete api.defaults.headers.common['Authorization'];
      delete api.defaults.headers.common['X-NavAI-Device-Id'];
      delete api.defaults.headers.common['X-NavAI-Session-Id'];
    }
  }, [accessToken]);

  // Active session heartbeat (every 60s + on tab visibility return)
  useEffect(() => {
    if (!user || user.isDemo || !accessToken) return;

    const runHeartbeat = async () => {
      const result = await sendSessionHeartbeat({
        accessToken,
        userId: user.id,
      });

      if (!result.valid && !result.offline) {
        // Session explicitly expired or terminated on backend
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        clearStoredSessionId();
        setUser(null);
        setSession(null);
        setAccessToken(null);
        setRefreshToken(null);
        localStorage.removeItem('navai_user');
        localStorage.removeItem('navai_access_token');
        localStorage.removeItem('navai_refresh_token');
      }
    };

    const intervalId = setInterval(runHeartbeat, 60000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const now = Date.now();
        if (now - lastVisibilityHeartbeatRef.current > 15000) {
          lastVisibilityHeartbeatRef.current = now;
          runHeartbeat();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user, accessToken]);

  const login = (userData, accessTokenData, refreshTokenData) => {
    setUser(userData);
    setAccessToken(accessTokenData);
    setRefreshToken(refreshTokenData);
    localStorage.setItem('navai_user', JSON.stringify(userData));
    localStorage.setItem('navai_access_token', accessTokenData);
    localStorage.setItem('navai_refresh_token', refreshTokenData || '');
  };

  const loginAsDemo = useCallback(() => {
    setUser(DEMO_USER);
    setAccessToken('demo-access-token');
    setRefreshToken('demo-refresh-token');
    localStorage.setItem('navai_user', JSON.stringify(DEMO_USER));
    localStorage.setItem('navai_access_token', 'demo-access-token');
    localStorage.setItem('navai_refresh_token', 'demo-refresh-token');
    return DEMO_USER;
  }, []);

  const clearBlockedSession = useCallback(() => {
    setBlockedSessionInfo(null);
  }, []);

  const retryBlockedLogin = useCallback(async () => {
    if (!blockedSessionInfo) {
      return { allowed: false, needsReauth: true };
    }

    // Case 1: Token-based claim check (fast, avoids hitting signInWithPassword on every poll)
    if (blockedSessionInfo.pendingAccessToken && blockedSessionInfo.pendingUser) {
      try {
        // Restore Supabase session temporarily if needed so RPC fallback has auth.uid()
        if (blockedSessionInfo.pendingSession?.refresh_token) {
          await supabase.auth.setSession({
            access_token: blockedSessionInfo.pendingSession.access_token,
            refresh_token: blockedSessionInfo.pendingSession.refresh_token,
          }).catch(() => {});
        }

        const claimResult = await claimSingleDeviceSession({
          accessToken: blockedSessionInfo.pendingAccessToken,
          userId: blockedSessionInfo.pendingUser.id,
        });

        if (!claimResult.allowed) {
          await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
          setBlockedSessionInfo((prev) =>
            prev ? { ...prev, activeSession: claimResult.activeSession } : prev
          );
          return { allowed: false, activeSession: claimResult.activeSession };
        }

        const formatted = formatUser(blockedSessionInfo.pendingUser);
        setBlockedSessionInfo(null);
        setUser(formatted);
        setSession(blockedSessionInfo.pendingSession || null);
        setAccessToken(blockedSessionInfo.pendingAccessToken);
        setRefreshToken(blockedSessionInfo.pendingSession?.refresh_token || null);
        localStorage.setItem('navai_user', JSON.stringify(formatted));
        localStorage.setItem('navai_access_token', blockedSessionInfo.pendingAccessToken);
        localStorage.setItem(
          'navai_refresh_token',
          blockedSessionInfo.pendingSession?.refresh_token || ''
        );
        return { allowed: true };
      } catch {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
        // Fall through to credential-based login if token expired
        if (!blockedSessionInfo.pendingCredentials) {
          return { allowed: false, needsReauth: true };
        }
      }
    }

    // Case 2: Email/Password credentials held in memory for this blocked attempt
    if (blockedSessionInfo.pendingCredentials) {
      try {
        await loginWithSupabase(blockedSessionInfo.pendingCredentials);
        return { allowed: true };
      } catch (err) {
        if (err?.code === 'ACCOUNT_ALREADY_ACTIVE') {
          return { allowed: false, activeSession: err.activeSession };
        }
        throw err;
      }
    }

    return { allowed: false, needsReauth: true };
  }, [blockedSessionInfo]);

  const logout = async () => {
    const currentAccessToken = accessToken;
    const currentUserId = user?.id;
    const isDemoUser = user?.isDemo;

    // Clear local auth & UI state immediately so logout feels instantaneous
    setBlockedSessionInfo(null);
    setUser(null);
    setSession(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('navai_user');
    localStorage.removeItem('navai_access_token');
    localStorage.removeItem('navai_refresh_token');
    localStorage.removeItem('navai_active_section');
    sessionStorage.removeItem('navai_active_section');
    useUIStateStore.getState().resetUserScopedState();

    // Release remote session and local caches in the background without blocking UI
    creditService.clearLocalCreditCache(currentUserId);
    clearAllUserQueryCache().catch(() => {});

    if (!isDemoUser) {
      // Resolve live token before clearing Supabase local session so both Worker
      // and Supabase RPC fallback remain authenticated during release.
      let tokenToRelease = currentAccessToken;
      if (!tokenToRelease) {
        try {
          const { data } = await supabase.auth.getSession();
          tokenToRelease = data?.session?.access_token || null;
        } catch {}
      }
      await releaseSingleDeviceSession({
        accessToken: tokenToRelease,
        userId: currentUserId,
      }).catch(() => {});
      await supabase.auth.signOut({ scope: 'local' }).catch((err) => {
        console.warn('Supabase signOut error:', err);
      });
    } else {
      clearStoredSessionId();
    }
  };

  const value = {
    user,
    session,
    authEvent,
    accessToken,
    refreshToken,
    blockedSessionInfo,
    clearBlockedSession,
    retryBlockedLogin,
    login,
    loginAsDemo,
    logout,
    signUpWithSupabase,
    loginWithSupabase,
    loginWithGoogle,
    resetPassword,
    resendConfirmationEmail,
    updateProfile,
    saveOnboardingDetails,
    updateCareerProfile,
    supabase,
    api,
    isAuthenticated: !!user,
    isDemo: !!user?.isDemo,
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

