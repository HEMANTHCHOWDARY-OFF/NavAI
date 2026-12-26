import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({ isOpen, onClose, title, children, footer = null, maxWidth = 'max-w-xl' }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#17221B]/50 dark:bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div
        className={`relative w-full ${maxWidth} bg-[#FFFFFF] dark:bg-[#101012] rounded-2xl border border-[#DDE3DD] dark:border-white/10 shadow-2xl flex flex-col max-h-[90vh] z-10 overflow-hidden`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDE3DD] dark:border-white/10">
          <h3 className="text-base font-semibold text-[#171615] dark:text-[#F0EEEC]">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#858079] dark:text-[#8A8885] hover:text-[#171615] dark:hover:text-[#F0EEEC] hover:bg-[#F2F0ED] dark:hover:bg-[#17171A] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 overflow-y-auto text-sm text-[#66615C] dark:text-[#B5B3B0]">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#DDE3DD] dark:border-white/10 bg-[#FAF9F7] dark:bg-[#09090B]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};
