import React, { useCallback, useEffect, useRef, useState } from 'react';

const isAndroidDevice = () =>
  typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');

const isMobileDevice = () =>
  typeof navigator !== 'undefined' &&
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent || '');

const isLikelyInAppOrCustomTab = () =>
  typeof navigator !== 'undefined' &&
  /FBAN|FBAV|Instagram|Line|WhatsApp|Snapchat|Twitter|LinkedInApp|; wv\)/i.test(navigator.userAgent || '');

const getOpenInChromeIntentUrl = () => {
  if (typeof window === 'undefined') return '';
  const { host, pathname, search, hash } = window.location;
  const fallback = encodeURIComponent(window.location.href);
  return `intent://${host}${pathname}${search}${hash}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${fallback};end`;
};

/**
 * CandidateVideoPanel
 * Displays the candidate's live webcam video feed with controls to toggle
 * camera, mute/unmute microphone, and audio responsiveness indicator.
 *
 * Mobile reliability:
 * - On mobile, checks navigator.permissions first and lets the user tap "Allow Camera"
 *   when state is 'prompt' so browsers that suppress auto-prompts don't auto-deny.
 * - Direct button taps invoke getUserMedia synchronously inside the user gesture.
 * - Distinguishes prompt / denied / busy / unavailable / insecure honestly.
 */
export const CandidateVideoPanel = ({
  candidateName = 'Candidate',
  micMuted = false,
  onToggleMic,
  cameraEnabled = true,
  onToggleCamera,
  liveVolume = 0,
  isRecording = false,
  className = '',
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const isMountedRef = useRef(true);
  const [permissionState, setPermissionState] = useState('requesting'); // 'requesting' | 'prompt' | 'granted' | 'denied' | 'busy' | 'unavailable' | 'insecure'

  const attachStreamToVideo = useCallback((stream) => {
    if (videoRef.current && stream) {
      if (videoRef.current.srcObject !== stream) {
        videoRef.current.srcObject = stream;
      }
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('[CandidateVideoPanel] Video play promise catch:', err);
        });
      }
    }
  }, []);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  /**
   * Acquires the webcam stream directly (call synchronously inside click handlers
   * on mobile to preserve transient user activation).
   */
  const requestWebcam = useCallback(
    async (fromUserGesture = false) => {
      if (typeof window !== 'undefined' && !window.isSecureContext) {
        if (isMountedRef.current) setPermissionState('insecure');
        return;
      }
      if (!navigator?.mediaDevices?.getUserMedia) {
        if (isMountedRef.current) setPermissionState('unavailable');
        return;
      }

      if (isMountedRef.current) setPermissionState('requesting');

      try {
        stopStream();
        let stream = null;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user',
            },
            audio: false,
          });
        } catch (constraintErr) {
          if (
            constraintErr?.name === 'OverconstrainedError' ||
            constraintErr?.name === 'ConstraintNotSatisfiedError' ||
            constraintErr?.name === 'TypeError'
          ) {
            try {
              stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'user' },
                audio: false,
              });
            } catch {
              stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
              });
            }
          } else {
            throw constraintErr;
          }
        }

        if (!isMountedRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        attachStreamToVideo(stream);
        setPermissionState('granted');
      } catch (err) {
        console.warn('[CandidateVideoPanel] Camera access request note:', err?.name || err?.message);
        if (!isMountedRef.current) return;

        if (
          err?.name === 'NotAllowedError' ||
          err?.name === 'PermissionDeniedError' ||
          err?.name === 'SecurityError'
        ) {
          // Verify whether the browser actually denied permission vs suppressed an unprompted mount request
          let actualState = null;
          if (typeof navigator !== 'undefined' && navigator.permissions?.query) {
            try {
              const status = await navigator.permissions.query({ name: 'camera' });
              actualState = status?.state || null;
            } catch {}
          }
          if (!isMountedRef.current) return;

          if (!fromUserGesture && actualState === 'prompt') {
            setPermissionState('prompt');
          } else if (actualState === 'granted') {
            // Permission was granted after race; retry once
            setPermissionState('prompt');
          } else {
            setPermissionState('denied');
          }
        } else if (err?.name === 'NotReadableError' || err?.name === 'TrackStartError') {
          setPermissionState('busy');
        } else {
          setPermissionState('unavailable');
        }
      }
    },
    [attachStreamToVideo, stopStream]
  );

  // Sync video element when visibility or permission state changes
  useEffect(() => {
    if (cameraEnabled && permissionState === 'granted' && streamRef.current) {
      attachStreamToVideo(streamRef.current);
    }
  }, [cameraEnabled, permissionState, attachStreamToVideo]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && cameraEnabled && permissionState === 'granted' && streamRef.current) {
        attachStreamToVideo(streamRef.current);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [cameraEnabled, permissionState, attachStreamToVideo]);

  // Lifecycle: check permission state first on mobile before invoking getUserMedia
  useEffect(() => {
    isMountedRef.current = true;
    let cancelled = false;

    const init = async () => {
      if (!cameraEnabled) {
        stopStream();
        return;
      }
      if (typeof window !== 'undefined' && !window.isSecureContext) {
        if (!cancelled) setPermissionState('insecure');
        return;
      }
      if (!navigator?.mediaDevices?.getUserMedia) {
        if (!cancelled) setPermissionState('unavailable');
        return;
      }

      if (isMobileDevice() && navigator.permissions?.query) {
        try {
          const status = await navigator.permissions.query({ name: 'camera' });
          if (cancelled) return;
          if (status.state === 'prompt') {
            // Let mobile users tap "Allow Camera" inside a real user gesture instead of
            // risking silent auto-denial in WebViews/Custom Tabs.
            setPermissionState('prompt');
            return;
          }
          if (status.state === 'denied') {
            setPermissionState('denied');
            return;
          }
        } catch {
          // Permissions API unsupported (e.g., iOS Safari) -> fall through to direct attempt
        }
      }

      if (!cancelled) {
        await requestWebcam(false);
      }
    };

    init();

    return () => {
      cancelled = true;
      isMountedRef.current = false;
      stopStream();
    };
  }, [cameraEnabled, requestWebcam, stopStream]);

  // Auto-recover if the user enables camera permission in browser settings
  useEffect(() => {
    if (!cameraEnabled || (permissionState !== 'denied' && permissionState !== 'prompt')) return;
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let permStatus = null;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'camera' })
      .then((status) => {
        if (cancelled) return;
        permStatus = status;
        status.onchange = () => {
          if (status.state === 'granted' && isMountedRef.current) {
            requestWebcam(false);
          }
        };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (permStatus) permStatus.onchange = null;
    };
  }, [cameraEnabled, permissionState, requestWebcam]);

  const handleVideoButtonClick = () => {
    if (cameraEnabled && permissionState !== 'granted') {
      // Fix: never turn camera off when the button says "Start Video" — retry permission directly in this tap!
      requestWebcam(true);
      return;
    }
    if (!cameraEnabled) {
      if (onToggleCamera) onToggleCamera();
      requestWebcam(true);
      return;
    }
    if (onToggleCamera) onToggleCamera();
  };

  const isInAppWebView = isLikelyInAppOrCustomTab();
  const showOpenInChrome = isAndroidDevice() && (permissionState === 'denied' || isInAppWebView);
  const chromeIntentUrl = showOpenInChrome ? getOpenInChromeIntentUrl() : '';

  const initials =
    candidateName
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'ME';

  const statusTitle =
    permissionState === 'insecure'
      ? 'HTTPS Required for Camera'
      : permissionState === 'prompt'
      ? 'Camera Ready to Enable'
      : permissionState === 'denied'
      ? 'Camera Access Blocked'
      : permissionState === 'busy'
      ? 'Camera Busy in Another App'
      : permissionState === 'unavailable'
      ? 'Camera Not Detected'
      : !cameraEnabled
      ? 'Camera is Turned Off'
      : 'Initializing Camera Preview...';

  const statusDescription =
    permissionState === 'insecure'
      ? 'Mobile browsers block camera over HTTP. Open this app over HTTPS to enable video.'
      : permissionState === 'prompt'
      ? 'Tap "Allow Camera" below so your browser asks for camera permission.'
      : permissionState === 'denied'
      ? isInAppWebView
        ? 'In-app browsers block camera & mic. Tap Open in Chrome below.'
        : 'Allow Camera in site settings (lock/tune icon in address bar), or tap Open in Chrome.'
      : permissionState === 'busy'
      ? 'Close any other app using the camera, then tap Retry Camera.'
      : !cameraEnabled
      ? 'Tap "Turn On Camera" below whenever you are ready to stream your video.'
      : 'Voice and text responses remain fully active.';

  return (
    <div className={`relative flex flex-col h-full w-full rounded-2xl bg-[#111A17] dark:bg-[#0D1412] border border-[#E4EAE8] dark:border-white/10 overflow-hidden shadow-sm select-none ${className}`}>
      
      {/* Live Video Feed Background */}
      <div className="absolute inset-0 flex items-center justify-center bg-black overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          onLoadedMetadata={(e) => {
            try {
              e.currentTarget.play();
            } catch {}
          }}
          onCanPlay={(e) => {
            try {
              e.currentTarget.play();
            } catch {}
          }}
          className={`w-full h-full object-cover transform -scale-x-100 ${
            cameraEnabled && permissionState === 'granted' ? 'block' : 'hidden'
          }`}
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 pointer-events-none" />
      </div>

      {/* Top Overlay Bar */}
      <div className="relative z-20 p-3 sm:p-3.5 flex items-center justify-between gap-2 pointer-events-none shrink-0">
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-[#176B55] border border-[#85E3BE] dark:bg-[#FF7028] dark:border-[#FF9B32]" />
          <span className="text-xs font-semibold text-white tracking-tight">You</span>
          <span className="text-[10px] font-mono text-white/60">• Candidate</span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10" title="Candidate microphone activity">
            <svg className={`w-3.5 h-3.5 ${micMuted ? 'text-rose-400' : 'text-[#85E3BE] dark:text-[#FF9B32]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {micMuted ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z M3 3l18 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              )}
            </svg>

            <div className="flex space-x-0.5 items-end h-3 w-8">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((threshold, idx) => {
                const isActive = !micMuted && liveVolume / 100 >= threshold;
                return (
                  <div
                    key={idx}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      isActive ? 'bg-[#22A06B] dark:bg-[#FF7028] h-3' : 'bg-white/20 h-1'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {isRecording && (
            <div className="flex items-center gap-1.5 bg-rose-500/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-rose-300/40 text-[10px] font-bold text-white uppercase tracking-wider animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>REC</span>
            </div>
          )}
        </div>
      </div>

      {/* Fallback Card (proper spacing above bottom toolbar so buttons never overlap on mobile) */}
      {(!cameraEnabled || permissionState !== 'granted') && (
        <div className="flex-1 min-h-0 relative z-10 overflow-y-auto px-4 pt-1 pb-2 flex flex-col items-center">
          <div className="my-auto flex flex-col items-center text-center space-y-2">
            <div className="w-11 h-11 sm:w-20 sm:h-20 rounded-full bg-[#176B55]/30 dark:bg-[#FF7028]/25 border-2 border-[#176B55]/50 dark:border-[#FF7028]/45 flex items-center justify-center text-white text-base sm:text-2xl font-bold font-mono shadow-inner shrink-0">
              {initials}
            </div>

            <div className="max-w-xs">
              <p className="text-xs sm:text-sm font-semibold text-white/90">{statusTitle}</p>
              <p className="text-[11px] text-white/65 mt-0.5 leading-snug">{statusDescription}</p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5">
              {cameraEnabled && permissionState === 'prompt' && (
                <button
                  type="button"
                  onClick={() => requestWebcam(true)}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white transition-all shadow-sm cursor-pointer"
                >
                  Allow Camera
                </button>
              )}

              {cameraEnabled && (permissionState === 'denied' || permissionState === 'busy' || permissionState === 'unavailable') && (
                <button
                  type="button"
                  onClick={() => requestWebcam(true)}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white transition-all shadow-sm cursor-pointer"
                >
                  Retry Camera
                </button>
              )}

              {showOpenInChrome && chromeIntentUrl && (
                <a
                  href={chromeIntentUrl}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/25 transition-all shadow-sm cursor-pointer"
                >
                  Open in Chrome
                </a>
              )}

              {!cameraEnabled && (
                <button
                  type="button"
                  onClick={handleVideoButtonClick}
                  className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white transition-all shadow-sm cursor-pointer flex items-center gap-1.5"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span>Turn On Camera</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Toolbar */}
      <div className="mt-auto relative z-20 p-3 sm:p-3.5 pt-2 flex items-center justify-between gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-[11px] text-white/80">
          <span>{cameraEnabled && permissionState === 'granted' ? '📷 Cam Active' : '📷 Cam Off'}</span>
          <span className="text-white/30">•</span>
          <span>{micMuted ? '🔇 Mic Muted' : '🎙️ Mic Active'}</span>
        </div>

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            onClick={onToggleMic}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md cursor-pointer ${
              micMuted
                ? 'bg-rose-600/90 hover:bg-rose-600 text-white border border-rose-400/50'
                : 'bg-black/70 hover:bg-black/90 text-white border border-white/15'
            }`}
            title={micMuted ? 'Unmute microphone' : 'Mute microphone'}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {micMuted ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z M3 3l18 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              )}
            </svg>
            <span>{micMuted ? 'Unmute' : 'Mute'}</span>
          </button>

          <button
            type="button"
            onClick={handleVideoButtonClick}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md cursor-pointer ${
              !cameraEnabled || permissionState !== 'granted'
                ? 'bg-rose-600/90 hover:bg-rose-600 text-white border border-rose-400/50'
                : 'bg-black/70 hover:bg-black/90 text-white border border-white/15'
            }`}
            title={cameraEnabled && permissionState === 'granted' ? 'Turn off camera' : 'Turn on camera'}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {cameraEnabled && permissionState === 'granted' ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z M3 3l18 18" />
              )}
            </svg>
            <span>{cameraEnabled && permissionState === 'granted' ? 'Stop Video' : 'Start Video'}</span>
          </button>
        </div>
      </div>

    </div>
  );
};

export default CandidateVideoPanel;
