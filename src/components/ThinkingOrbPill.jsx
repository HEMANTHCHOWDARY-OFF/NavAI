import React from 'react';
import { ThinkingOrb } from 'thinking-orbs';

/**
 * Fallback animated SVG thinking orb.
 * Rendered if ThinkingOrb canvas fails or encounters any runtime issue.
 */
const FallbackThinkingOrb = ({ size = 32, color = '#2F6B4F' }) => {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center flex-shrink-0"
      role="img"
      aria-label="Thinking..."
    >
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-20"
        style={{ backgroundColor: color }}
      />
      <span
        className="absolute inset-0.5 rounded-full border-2 border-t-transparent animate-spin"
        style={{ borderColor: color, borderTopColor: 'transparent' }}
      />
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
};

/**
 * Local ErrorBoundary for ThinkingOrb to prevent canvas/library errors
 * from crashing the entire React tree into a blank screen.
 */
class OrbErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.warn('[ThinkingOrbPill] ThinkingOrb encountered an issue, gracefully rendering SVG fallback:', error);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

const VALID_ORB_STATES = [
  'working',
  'searching',
  'solving',
  'listening',
  'connecting',
  'weaving',
  'composing',
  'breathing',
  'shaping',
];

const VALID_ORB_SIZES = [20, 32, 64];

/**
 * ThinkingOrbPill
 * Light-background animated AI thinking capsule matching NavAI's theme.
 * Enforces valid size presets (20 | 32 | 64) and states to prevent canvas engine crashes.
 */
const ThinkingOrbPill = ({
  text = 'Thinking....',
  state = 'searching',
  size = 32,
  color = '#2F6B4F',
  theme = 'light',
  className = '',
  orbClassName = '',
}) => {
  // Clamp or map to valid thinking-orbs presets: strictly 20, 32, or 64
  const numericSize = Number(size);
  const safeSize = VALID_ORB_SIZES.includes(numericSize)
    ? numericSize
    : (numericSize <= 24 ? 20 : numericSize <= 48 ? 32 : 64);

  // Validate state to prevent undefined preset lookups in thinking-orbs
  const safeState = VALID_ORB_STATES.includes(state) ? state : 'searching';

  return (
    <div
      className={`inline-flex items-center gap-3 px-4 py-2 rounded-full bg-[#FFFFFF] border border-[#DDE3DD] shadow-[0_4px_16px_rgba(23,34,27,0.06)] text-[#17221B] transition-all duration-300 ${className}`}
    >
      <div className={`flex items-center justify-center flex-shrink-0 ${orbClassName}`}>
        <OrbErrorBoundary fallback={<FallbackThinkingOrb size={safeSize} color={color} />}>
          <ThinkingOrb
            state={safeState}
            size={safeSize}
            theme={theme}
            color={color}
          />
        </OrbErrorBoundary>
      </div>
      <span className="text-xs sm:text-sm font-medium tracking-tight text-[#17221B] select-none font-['Inter',sans-serif]">
        {text}
      </span>
    </div>
  );
};

export default ThinkingOrbPill;
