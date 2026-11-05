import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { supabase } from '../utils/supabaseClient';
import { profileService } from '../services/profileService';
import { careerMetricsService } from '../services/careerMetricsService';
import { creditService } from '../services/creditService';


export const AuthContext = createContext();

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
        const { data: { session: initialSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.warn('Supabase getSession error:', error.message);
        }

        if (initialSession?.user && mounted) {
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

        // Fallback to localStorage if Supabase has no active session
        const storedUser = localStorage.getItem('navai_user');
        const storedAccessToken = localStorage.getItem('navai_access_token');
        const storedRefreshToken = localStorage.getItem('navai_refresh_token');
        if (storedUser && storedAccessToken && mounted) {
          setUser(JSON.parse(storedUser));
          setAccessToken(storedAccessToken);
          setRefreshToken(storedRefreshToken);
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
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      console.log(`[NavAI Realtime Auth] Event: ${event}`, newSession?.user?.email || 'No user');

      setAuthEvent(event);
      setSession(newSession);

      if (newSession?.user) {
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
        setUser(null);
        setAccessToken(null);
        setRefreshToken(null);
        localStorage.removeItem('navai_user');
        localStorage.removeItem('navai_access_token');
        localStorage.removeItem('navai_refresh_token');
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
      const formatted = formatUser(data.session.user);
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
  };

  // Supabase Login with Email/Password
  const loginWithSupabase = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    if (data.session?.user) {
      const formatted = formatUser(data.session.user);
      setUser(formatted);
      setSession(data.session);
      setAccessToken(data.session.access_token);
      setRefreshToken(data.session.refresh_token);
      localStorage.setItem('navai_user', JSON.stringify(formatted));
      localStorage.setItem('navai_access_token', data.session.access_token);
      localStorage.setItem('navai_refresh_token', data.session.refresh_token || '');
    }

    return data;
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
    return await profileService.saveOnboardingData({
      user,
      updateProfile,
      data: onboardingPayload,
    });
  };

  // Direct career profile updates from Profile settings (without re-running onboarding)
  const updateCareerProfile = async (careerData) => {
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
      api.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
    } else {
      delete api.defaults.headers.common['Authorization'];
    }
  }, [accessToken]);

  const login = (userData, accessTokenData, refreshTokenData) => {
    setUser(userData);
    setAccessToken(accessTokenData);
    setRefreshToken(refreshTokenData);
    localStorage.setItem('navai_user', JSON.stringify(userData));
    localStorage.setItem('navai_access_token', accessTokenData);
    localStorage.setItem('navai_refresh_token', refreshTokenData || '');
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase signOut error:', err);
    }
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('navai_user');
    localStorage.removeItem('navai_access_token');
    localStorage.removeItem('navai_refresh_token');
  };

  const value = {
    user,
    session,
    authEvent,
    accessToken,
    refreshToken,
    login,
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
    isLoading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

