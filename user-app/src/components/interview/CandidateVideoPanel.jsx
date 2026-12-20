import React, { useEffect, useRef, useState } from 'react';

/**
 * CandidateVideoPanel
 * Displays the candidate's live webcam video feed with controls to toggle
 * camera, mute/unmute microphone, and audio responsiveness indicator.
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
  const [permissionState, setPermissionState] = useState('requesting'); // 'requesting' | 'granted' | 'denied' | 'unavailable' | 'insecure'
  const [retryCount, setRetryCount] = useState(0);

  // Helper to attach stream to video element and initiate playback
  const attachStreamToVideo = (stream) => {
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
  };

  // Synchronize stream with video DOM element reliably on state changes & tab visibility
  useEffect(() => {
    if (cameraEnabled && permissionState === 'granted' && streamRef.current) {
      attachStreamToVideo(streamRef.current);
    }
  }, [cameraEnabled, permissionState]);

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
  }, [cameraEnabled, permissionState]);

  // Initialize and manage candidate webcam video stream
  useEffect(() => {
    let isMounted = true;

    const startWebcam = async () => {
      // If camera is explicitly disabled by user, stop stream
      if (!cameraEnabled) {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
        return;
      }

      try {
        if (typeof window !== 'undefined' && !window.isSecureContext) {
          if (isMounted) setPermissionState('insecure');
          return;
        }
        if (!navigator?.mediaDevices?.getUserMedia) {
          if (isMounted) setPermissionState('unavailable');
          return;
        }

        if (isMounted) setPermissionState('requesting');

        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 1280 },
              height: { ideal: 720 },
              facingMode: 'user',
            },
            // Audio is handled separately to prevent feedback loops in local preview
            audio: false,
          });
        } catch (constraintErr) {
          if (
            constraintErr?.name === 'OverconstrainedError' ||
            constraintErr?.name === 'ConstraintNotSatisfiedError'
          ) {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: 'user' },
              audio: false,
            });
          } else {
            throw constraintErr;
          }
        }

        if (!isMounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        attachStreamToVideo(stream);
        setPermissionState('granted');
      } catch (err) {
        console.warn('[CandidateVideoPanel] Camera access request note:', err?.name || err?.message);
        if (isMounted) {
          if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
            setPermissionState('denied');
          } else {
            setPermissionState('unavailable');
          }
        }
      }
    };

    startWebcam();

    return () => {
      isMounted = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [cameraEnabled, retryCount]);

  // Auto-retry if the user enables camera permission in browser settings
  useEffect(() => {
    if (!cameraEnabled || permissionState !== 'denied') return;
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let permStatus = null;
    let cancelled = false;
    navigator.permissions
      .query({ name: 'camera' })
      .then((status) => {
        if (cancelled) return;
        permStatus = status;
        if (status.state === 'granted') {
          setRetryCount((c) => c + 1);
          return;
        }
        status.onchange = () => {
          if (status.state === 'granted') {
            setRetryCount((c) => c + 1);
          }
        };
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (permStatus) permStatus.onchange = null;
    };
  }, [cameraEnabled, permissionState]);

  const isInAppWebView =
    typeof navigator !== 'undefined' &&
    /FBAN|FBAV|Instagram|Line|WhatsApp|Snapchat|Twitter|LinkedInApp|; wv\)/i.test(navigator.userAgent || '');

  const initials = candidateName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'ME';

  return (
    <div className={`relative flex flex-col h-full w-full rounded-2xl bg-[#111A17] dark:bg-[#0D1412] border border-[#E4EAE8] dark:border-white/10 overflow-hidden shadow-sm select-none ${className}`}>
      
      {/* Live Video Feed Background */}
      <div className="absolute inset-0 flex items-center justify-center bg-black overflow-hidden">
        {/* Always rendered in the DOM so videoRef is immediately available upon stream acquisition */}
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

        {/* Ambient Subtle Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 pointer-events-none" />
      </div>

      {/* Top Overlay Bar: Candidate Label & Audio Meter */}
      <div className="relative z-20 p-3 sm:p-3.5 flex items-center justify-between gap-2 pointer-events-none shrink-0">
        {/* Top-Left: You / Candidate Badge */}
        <div className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-[#176B55] border border-[#85E3BE] dark:bg-[#FF7028] dark:border-[#FF9B32]" />
          <span className="text-xs font-semibold text-white tracking-tight">
            You
          </span>
          <span className="text-[10px] font-mono text-white/60">
            • Candidate
          </span>
        </div>

        {/* Top-Right: Audio Level Visualizer & Mic Status */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Live Volume Meter Bar */}
          <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10" title="Candidate microphone activity">
            <svg className={`w-3.5 h-3.5 ${micMuted ? 'text-rose-400' : 'text-[#85E3BE] dark:text-[#FF9B32]'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {micMuted ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z M3 3l18 18" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              )}
            </svg>

            {/* Audio volume bars */}
            <div className="flex space-x-0.5 items-end h-3 w-8">
              {[0.2, 0.4, 0.6, 0.8, 1.0].map((threshold, idx) => {
                const isActive = !micMuted && (liveVolume / 100) >= threshold;
                return (
                  <div
                    key={idx}
                    className={`w-1 rounded-full transition-all duration-75 ${
                      isActive
                        ? 'bg-[#22A06B] dark:bg-[#FF7028] h-3'
                        : 'bg-white/20 h-1'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Recording Badge */}
          {isRecording && (
            <div className="flex items-center gap-1.5 bg-rose-500/80 backdrop-blur-md px-2.5 py-1 rounded-full border border-rose-300/40 text-[10px] font-bold text-white uppercase tracking-wider animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>REC</span>
            </div>
          )}
        </div>
      </div>

      {/* Sleek Fallback Card in flex flow so it never overlaps top or bottom toolbars */}
      {(!cameraEnabled || permissionState !== 'granted') && (
        <div className="flex-1 min-h-0 relative z-10 overflow-y-auto px-4 py-1 flex flex-col items-center">
          <div className="my-auto flex flex-col items-center text-center space-y-1.5 sm:space-y-2.5">
            <div className="w-11 h-11 sm:w-20 sm:h-20 rounded-full bg-[#176B55]/30 dark:bg-[#FF7028]/25 border-2 border-[#176B55]/50 dark:border-[#FF7028]/45 flex items-center justify-center text-white text-base sm:text-2xl font-bold font-mono shadow-inner shrink-0">
              {initials}
            </div>

            <div className="max-w-xs">
              <p className="text-xs sm:text-sm font-semibold text-white/90">
                {permissionState === 'insecure'
                  ? 'HTTPS Required for Camera'
                  : permissionState === 'denied'
                  ? 'Camera Permission Denied'
                  : permissionState === 'unavailable'
                  ? 'Camera Not Detected'
                  : !cameraEnabled
                  ? 'Camera is Turned Off'
                  : 'Initializing Camera Preview...'}
              </p>
              <p className="text-[11px] text-white/60 mt-0.5 leading-snug">
                {permissionState === 'insecure'
                  ? 'Mobile browsers block camera access over HTTP. Open this app over HTTPS to enable video.'
                  : permissionState === 'denied'
                  ? isInAppWebView
                    ? 'In-app browsers often block camera & mic. Tap ⋮ (menu) → Open in Chrome/Browser.'
                    : 'Allow Camera in site settings (lock icon), or tap ⋮ → Open in Chrome if in an in-app browser.'
                  : !cameraEnabled
                  ? 'Tap "Turn On Camera" below whenever you are ready to stream your video.'
                  : 'Voice and text responses remain fully active.'}
              </p>
            </div>

            {cameraEnabled && (permissionState === 'denied' || permissionState === 'unavailable') && (
              <button
                type="button"
                onClick={() => setRetryCount((c) => c + 1)}
                className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white transition-all shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <span>Retry Camera</span>
              </button>
            )}

            {!cameraEnabled && (
              <button
                type="button"
                onClick={onToggleCamera}
                className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-[#176B55] hover:bg-[#2E8B78] dark:bg-[#FF7028] dark:hover:bg-[#E55B17] text-white transition-all shadow-sm cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Turn On Camera</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Bottom Floating Toolbar: Camera & Mic Controls */}
      <div className="mt-auto relative z-20 p-3 sm:p-3.5 flex items-center justify-between gap-3 shrink-0">
        {/* Device State summary pill */}
        <div className="hidden sm:flex items-center gap-2 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 text-[11px] text-white/80">
          <span>{cameraEnabled && permissionState === 'granted' ? '📷 Cam Active' : '📷 Cam Off'}</span>
          <span className="text-white/30">•</span>
          <span>{micMuted ? '🔇 Mic Muted' : '🎙️ Mic Active'}</span>
        </div>

        {/* Action Toggle Buttons */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Microphone Mute / Unmute Button */}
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

          {/* Camera On / Off Button */}
          <button
            type="button"
            onClick={onToggleCamera}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 shadow-md cursor-pointer ${
              !cameraEnabled || permissionState !== 'granted'
                ? 'bg-rose-600/90 hover:bg-rose-600 text-white border border-rose-400/50'
                : 'bg-black/70 hover:bg-black/90 text-white border border-white/15'
            }`}
            title={cameraEnabled ? 'Turn off camera' : 'Turn on camera'}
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
