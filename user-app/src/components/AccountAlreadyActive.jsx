import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Laptop,
  Monitor,
  Smartphone,
  Tablet,
  ShieldAlert,
  RefreshCw,
  ArrowLeft,
  Clock,
} from 'lucide-react';
import { ThemeToggle } from '../contexts/ThemeContext';
import AppAmbientBackground from './AppAmbientBackground';

function getDeviceIcon(deviceType) {
  switch (deviceType) {
    case 'Laptop':
      return Laptop;
    case 'Mobile':
      return Smartphone;
    case 'Tablet':
      return Tablet;
    case 'Desktop':
    default:
      return Monitor;
  }
}

export function formatLastActiveTime(timestamp) {
  if (!timestamp) return null;
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return null;

  const diffSeconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
  let relative = 'Just now';
  if (diffSeconds >= 60 && diffSeconds < 3600) {
    const mins = Math.floor(diffSeconds / 60);
    relative = `${mins} ${mins === 1 ? 'minute' : 'minutes'} ago`;
  } else if (diffSeconds >= 3600 && diffSeconds < 86400) {
    const hrs = Math.floor(diffSeconds / 3600);
    relative = `${hrs} ${hrs === 1 ? 'hour' : 'hours'} ago`;
  } else if (diffSeconds >= 86400) {
    const days = Math.floor(diffSeconds / 86400);
    relative = `${days} ${days === 1 ? 'day' : 'days'} ago`;
  }

  const formatted = date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${relative} (${formatted})`;
}

const AccountAlreadyActive = ({
  activeSession,
  email,
  onTryAgain,
  onBackToLogin,
}) => {
  const navigate = useNavigate();
  const [isRetrying, setIsRetrying] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const checkInFlightRef = useRef(false);

  const deviceName = activeSession?.deviceName || null;
  const deviceType = activeSession?.deviceType || null;
  const lastActiveFormatted = formatLastActiveTime(activeSession?.lastActiveAt);
  const DeviceIcon = getDeviceIcon(deviceType);

  const runSessionCheck = useCallback(
    async ({ silent = false } = {}) => {
      if (!onTryAgain || checkInFlightRef.current) return;
      checkInFlightRef.current = true;
      if (!silent) {
        setIsRetrying(true);
        setStatusNote('');
      }

      try {
        const result = await onTryAgain();
        if (result?.allowed) {
          navigate('/', { state: { justLoggedIn: true } });
          return;
        }
        if (result?.needsReauth) {
          if (onBackToLogin) {
            onBackToLogin();
          } else {
            navigate('/login');
          }
          return;
        }
        if (!silent) {
          setStatusNote('The other device is still active. Please log out from that device first.');
        }
      } catch (err) {
        if (!silent) {
          setStatusNote(err?.message || 'Unable to verify session status right now. Please try again.');
        }
      } finally {
        checkInFlightRef.current = false;
        if (!silent) {
          setIsRetrying(false);
        }
      }
    },
    [onTryAgain, onBackToLogin, navigate]
  );

  // Fast background polling + immediate visibility/focus check so logging out
  // on the other device signs this device in automatically within ~2.5s.
  useEffect(() => {
    if (!onTryAgain) return undefined;

    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible') {
        runSessionCheck({ silent: true });
      }
    }, 2500);

    const handleResume = () => {
      if (document.visibilityState === 'visible') {
        runSessionCheck({ silent: true });
      }
    };

    document.addEventListener('visibilitychange', handleResume);
    window.addEventListener('focus', handleResume);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleResume);
      window.removeEventListener('focus', handleResume);
    };
  }, [onTryAgain, runSessionCheck]);

  const handleTryAgain = () => runSessionCheck({ silent: false });

  const handleBack = () => {
    if (onBackToLogin) {
      onBackToLogin();
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F8F3] dark:bg-[#060606] text-[#17221B] dark:text-[#F0EEEC] px-4 sm:px-6 py-10 relative overflow-hidden selection:bg-[#D8E8DC] dark:selection:bg-[#F0584D]/30 selection:text-[#17221B] dark:selection:text-white font-['Inter',sans-serif]">
      <AppAmbientBackground />
      {/* Subtle background ambient accents matching Login */}
      <div className="dark:hidden absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D8E8DC]/60 blur-3xl pointer-events-none" />
      <div className="dark:hidden absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#E7B65A]/15 blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative z-10">
        <div className="bg-[#FFFFFF] dark:bg-[#0E0E10] rounded-3xl shadow-[0_20px_50px_rgba(23,34,27,0.05)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.8)] border border-[#DDE3DD] dark:border-white/10 p-6 sm:p-8 lg:p-10">
          {/* Header: Brand + ThemeToggle */}
          <div className="flex items-center justify-between mb-8">
            <div
              className="flex items-center space-x-3 cursor-pointer"
              onClick={() => navigate('/')}
            >
              <div className="relative w-9 h-9 flex items-center justify-center">
                <svg viewBox="0 0 32 32" className="w-8 h-8" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 3L28 9.5V22.5L16 29L4 22.5V9.5L16 3Z" stroke="#17221B" strokeWidth="1.25" strokeLinejoin="round" className="opacity-40 dark:stroke-white dark:opacity-60" />
                  <path d="M16 3V16M16 16L28 22.5M16 16L4 22.5" stroke="#2F6B4F" strokeWidth="1.5" strokeLinecap="round" className="dark:stroke-[#F0584D]" />
                  <polygon points="16,3 28,9.5 16,16" fill="#2F6B4F" fillOpacity="0.12" className="dark:fill-[#F0584D]" />
                  <polygon points="4,9.5 16,16 4,22.5" fill="#D8E8DC" fillOpacity="0.45" className="dark:fill-[#F47167]/20" />
                  <circle cx="16" cy="16" r="2.2" fill="#E7B65A" className="dark:fill-[#E5E3E1]" />
                </svg>
              </div>
              <span className="text-2xl font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC]">
                Nav<span className="text-[#2F6B4F] dark:text-[#F0584D]">AI</span>
              </span>
            </div>
            <ThemeToggle showLabel />
          </div>

          {/* Status Pill */}
          <div className="mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-mono font-semibold uppercase tracking-wider bg-[#D8E8DC]/70 dark:bg-[#17171A] text-[#2F6B4F] dark:text-[#E5E3E1] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30">
              <ShieldAlert className="w-3.5 h-3.5" />
              Single-Device Security
            </span>
          </div>

          {/* Main Heading & Description */}
          <h1 className="text-2xl font-bold tracking-tight text-[#17221B] dark:text-[#F0EEEC] mb-2.5">
            Account Already Active
          </h1>
          <p className="text-sm text-[#667168] dark:text-[#969491] leading-relaxed mb-6">
            This account is currently logged in on another device. To keep your account secure, NavAI allows only one active device at a time.
          </p>

          {email && (
            <div className="mb-4 text-xs font-mono text-[#667168] dark:text-[#969491]">
              Account: <span className="text-[#17221B] dark:text-[#F0EEEC] font-medium">{email}</span>
            </div>
          )}

          {/* Active Device Metadata Card */}
          {(deviceName || deviceType || lastActiveFormatted) && (
            <div className="bg-[#F7F8F3] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-2xl p-4 sm:p-5 mb-6 space-y-3.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#667168] dark:text-[#969491]">
                Current Active Session
              </div>

              {deviceName && (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#D8E8DC]/70 dark:bg-[#17171A] border border-[#2F6B4F]/20 dark:border-[#F0584D]/30 flex items-center justify-center flex-shrink-0">
                      <DeviceIcon className="w-4 h-4 text-[#2F6B4F] dark:text-[#F0584D]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-[#667168] dark:text-[#969491]">Active Device</div>
                      <div className="text-sm font-semibold text-[#17221B] dark:text-[#F0EEEC] truncate">
                        {deviceName}
                      </div>
                    </div>
                  </div>
                  {deviceType && (
                    <span className="px-2.5 py-1 rounded-lg text-[11px] font-mono font-medium bg-[#FFFFFF] dark:bg-[#0E0E10] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F0EEEC] flex-shrink-0">
                      {deviceType}
                    </span>
                  )}
                </div>
              )}

              {!deviceName && deviceType && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[#667168] dark:text-[#969491]">Device Type</span>
                  <span className="font-medium text-[#17221B] dark:text-[#F0EEEC]">{deviceType}</span>
                </div>
              )}

              {lastActiveFormatted && (
                <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#DDE3DD] dark:border-white/10 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#667168] dark:text-[#969491]">
                    <Clock className="w-3.5 h-3.5" />
                    Last Active
                  </span>
                  <span className="font-medium text-[#17221B] dark:text-[#F0EEEC] text-right">
                    {lastActiveFormatted}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Live recheck feedback */}
          {statusNote && (
            <div className="mb-5 px-4 py-3 rounded-xl text-xs font-medium bg-[#F7F8F3] dark:bg-[#17171A] border border-[#DDE3DD] dark:border-white/10 text-[#17221B] dark:text-[#F0EEEC]">
              {statusNote}
            </div>
          )}

          {/* Secondary Information */}
          <p className="text-xs text-[#667168] dark:text-[#969491] leading-relaxed mb-6">
            To continue using NavAI on this device, please log out from your other device first. This screen checks automatically and will sign you in as soon as the other session ends.
          </p>

          {/* Actions */}
          <div className="space-y-3">
            <button
              type="button"
              onClick={handleTryAgain}
              disabled={isRetrying}
              className="w-full bg-[#2F6B4F] dark:bg-gradient-to-r dark:from-[#F0EEEC] dark:to-[#C8C6C4] dark:text-[#060606] hover:bg-[#25563e] dark:hover:opacity-95 text-[#F7F8F3] py-3 px-4 rounded-xl font-medium tracking-tight transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_4px_16px_rgba(47,107,79,0.25)] dark:shadow-[0_4px_20px_rgba(236,76,69,0.35)] flex items-center justify-center gap-2 text-sm"
            >
              <RefreshCw className={`w-4 h-4 ${isRetrying ? 'animate-spin' : ''}`} />
              <span>{isRetrying ? 'Checking Session...' : 'Try Again'}</span>
            </button>

            <button
              type="button"
              onClick={handleBack}
              disabled={isRetrying}
              className="w-full bg-[#FFFFFF] dark:bg-[#101012] border border-[#DDE3DD] dark:border-white/10 rounded-xl py-2.5 px-4 hover:bg-[#F7F8F3] dark:hover:bg-white/5 transition-colors text-xs font-medium text-[#17221B] dark:text-[#F0EEEC] flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Use a Different Account</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountAlreadyActive;
