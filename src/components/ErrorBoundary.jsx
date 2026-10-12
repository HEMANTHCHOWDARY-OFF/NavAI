import React from 'react';

/**
 * Universal NavAI ErrorBoundary
 * Catches unhandled JavaScript runtime exceptions during component rendering
 * and prevents the dreaded blank screen (White Screen of Death).
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('[ErrorBoundary] Unhandled component exception:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const errorMessage = this.state.error?.message || 'An unexpected rendering error occurred.';

      return (
        <div className="min-h-[400px] w-full flex items-center justify-center p-6 sm:p-10 font-['Inter',sans-serif]">
          <div className="bg-[#FFFFFF] border border-[#DDE3DD] rounded-3xl max-w-xl w-full p-8 sm:p-10 shadow-[0_12px_40px_rgba(23,34,27,0.06)] text-center relative overflow-hidden">
            {/* Top Emerald/Gold Bar */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#2F6B4F] via-[#E7B65A] to-[#2F6B4F]" />

            {/* Icon */}
            <div className="w-14 h-14 bg-[#D8E8DC] text-[#2F6B4F] border border-[#2F6B4F]/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>

            <span className="text-[11px] font-mono uppercase tracking-widest text-[#2F6B4F] font-bold block mb-1">
              NavAI Resilience Safeguard
            </span>
            <h2 className="text-xl font-bold text-[#17221B] tracking-tight mb-2">
              Something went wrong in this view
            </h2>
            <p className="text-xs text-[#667168] leading-relaxed max-w-md mx-auto mb-6">
              The application encountered a component rendering exception. We prevented the page from going blank and preserved your session.
            </p>

            {/* Error Message Box */}
            <div className="bg-[#F7F8F3] border border-[#DDE3DD] rounded-2xl p-3.5 mb-6 text-left">
              <span className="text-[10px] font-mono text-[#667168] uppercase tracking-wider block mb-1 font-semibold">
                Diagnostic Trace
              </span>
              <p className="text-xs font-mono text-rose-700 break-words line-clamp-3">
                {errorMessage}
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={this.handleReset}
                className="py-3 px-6 rounded-xl bg-[#2F6B4F] hover:bg-[#25563e] text-white text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2"
              >
                <span>↺ Try Again</span>
              </button>
              <button
                onClick={this.handleReload}
                className="py-3 px-6 rounded-xl bg-[#FFFFFF] hover:bg-[#D8E8DC]/50 border border-[#DDE3DD] text-[#17221B] text-xs font-semibold transition-all flex items-center justify-center gap-2"
              >
                <span>↻ Reload Page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
