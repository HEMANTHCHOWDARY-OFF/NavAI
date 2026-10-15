import React, { useEffect, useState, useRef } from 'react';
import { motion, useSpring } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export const CustomCursor = () => {
  const prefersReduced = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const [cursorState, setCursorState] = useState({
    expanded: false,
    text: '',
    variant: 'default', // 'default' | 'button' | 'view' | 'drag'
  });

  const [mousePos, setMousePos] = useState({ x: -100, y: -100 });
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Smooth springs for outer ring
  const springConfig = { damping: 28, stiffness: 320, mass: 0.5 };
  const ringX = useSpring(-100, springConfig);
  const ringY = useSpring(-100, springConfig);

  useEffect(() => {
    // Check for touch / mobile device
    const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    setIsTouchDevice(isTouch);
    if (isTouch || prefersReduced) return;

    const handleMouseMove = (e) => {
      const { clientX, clientY } = e;
      setMousePos({ x: clientX, y: clientY });
      ringX.set(clientX);
      ringY.set(clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    const handleElementHover = (e) => {
      const target = e.target.closest('[data-cursor], button, a, input, [role="button"]');
      if (target) {
        const customText = target.getAttribute('data-cursor') || '';
        const isClickable = target.tagName === 'BUTTON' || target.tagName === 'A' || target.getAttribute('role') === 'button';
        
        setCursorState({
          expanded: true,
          text: customText || (isClickable ? '' : ''),
          variant: customText ? 'labeled' : 'button',
        });
      } else {
        setCursorState({
          expanded: false,
          text: '',
          variant: 'default',
        });
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('mouseover', handleElementHover, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('mouseover', handleElementHover);
    };
  }, [isVisible, prefersReduced, ringX, ringY]);

  if (isTouchDevice || prefersReduced || !isVisible) {
    return null;
  }

  const isLabeled = Boolean(cursorState.text);

  return (
    <div className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden">
      {/* Inner Dot - moves instantly with pointer */}
      <div
        className="fixed top-0 left-0 w-2 h-2 rounded-full bg-[#17221B] transition-opacity duration-150"
        style={{
          transform: `translate3d(${mousePos.x - 4}px, ${mousePos.y - 4}px, 0)`,
          opacity: cursorState.expanded ? 0 : 0.9,
        }}
      />

      {/* Outer Follower Ring / Interactive Label Pod */}
      <motion.div
        className="fixed top-0 left-0 flex items-center justify-center rounded-full pointer-events-none"
        style={{
          x: ringX,
          y: ringY,
          translateX: '-50%',
          translateY: '-50%',
        }}
        animate={{
          width: isLabeled ? 76 : cursorState.expanded ? 44 : 28,
          height: isLabeled ? 76 : cursorState.expanded ? 44 : 28,
          backgroundColor: isLabeled
            ? '#17221B'
            : cursorState.expanded
            ? 'rgba(47, 107, 79, 0.12)'
            : 'rgba(23, 34, 27, 0.04)',
          borderColor: isLabeled
            ? '#2F6B4F'
            : cursorState.expanded
            ? '#2F6B4F'
            : 'rgba(23, 34, 27, 0.25)',
          borderWidth: isLabeled ? 1.5 : 1,
        }}
        transition={{ type: 'spring', damping: 24, stiffness: 350 }}
      >
        {isLabeled && (
          <motion.span
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            className="text-[10px] font-mono tracking-widest uppercase font-semibold text-[#F7F8F3] select-none text-center px-2"
          >
            {cursorState.text}
          </motion.span>
        )}
      </motion.div>
    </div>
  );
};
export default CustomCursor;
