import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';

export const PQ_EASE = [0.16, 1, 0.3, 1] as const;
export const PQ_SWEEP_EASE = [0.22, 1, 0.36, 1] as const;
export const PQ_CATEGORY_EXIT_S = 0.11;
export const PQ_CATEGORY_ENTER_S = 0.21;
export const PQ_CATEGORY_EXIT_EASE = [0.4, 0, 1, 1] as const;

export type TransitionDirection = 'forward' | 'back';

interface TransitionTriggerOptions {
  direction?: TransitionDirection;
  scrollToTop?: boolean;
}

interface ScreenTransitionContextValue {
  isTransitioning: boolean;
  direction: TransitionDirection;
  triggerTransition: (action: () => void, options?: TransitionTriggerOptions) => void;
}

const ScreenTransitionContext = createContext<ScreenTransitionContextValue>({
  isTransitioning: false,
  direction: 'forward',
  triggerTransition: (action) => action(),
});

export function useScreenTransition() {
  return useContext(ScreenTransitionContext);
}

interface SweepState {
  id: number;
  direction: TransitionDirection;
}

/**
 * Coordinates the Pak-Qatar Frosted Fractal-Glass Prism Sweep (#A32035, #F5B335, #007A48)
 * across screen, menu, product, and sub-view navigations while locking repeated taps.
 */
export const ScreenTransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const prefersReduced = useReducedMotion();
  const [sweep, setSweep] = useState<SweepState | null>(null);
  const [direction, setDirection] = useState<TransitionDirection>('forward');

  const inFlightRef = useRef(false);
  const midTimerRef = useRef<number | null>(null);
  const endTimerRef = useRef<number | null>(null);
  const sweepIdRef = useRef(0);

  useEffect(() => {
    return () => {
      if (midTimerRef.current !== null) window.clearTimeout(midTimerRef.current);
      if (endTimerRef.current !== null) window.clearTimeout(endTimerRef.current);
    };
  }, []);

  const triggerTransition = useCallback(
    (action: () => void, options?: TransitionTriggerOptions) => {
      if (inFlightRef.current) return;
      const nextDir: TransitionDirection = options?.direction ?? 'forward';
      const shouldResetScroll = options?.scrollToTop !== false;

      setDirection(nextDir);

      if (prefersReduced) {
        inFlightRef.current = true;
        action();
        if (shouldResetScroll && typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
        endTimerRef.current = window.setTimeout(() => {
          inFlightRef.current = false;
          endTimerRef.current = null;
        }, 120);
        return;
      }

      inFlightRef.current = true;
      sweepIdRef.current += 1;
      const currentId = sweepIdRef.current;
      setSweep({ id: currentId, direction: nextDir });

      midTimerRef.current = window.setTimeout(() => {
        midTimerRef.current = null;
        action();
        if (shouldResetScroll && typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 175);

      endTimerRef.current = window.setTimeout(() => {
        endTimerRef.current = null;
        inFlightRef.current = false;
        setSweep((prev) => (prev?.id === currentId ? null : prev));
      }, 440);
    },
    [prefersReduced]
  );

  const isForward = (sweep?.direction ?? 'forward') === 'forward';
  const lineStartX = isForward ? '-105%' : '105%';
  const lineEndX = isForward ? '105%' : '-105%';

  const lines = [
    {
      id: 'burgundy',
      color: '#A32035',
      glow: 'rgba(163, 32, 53, 0.3)',
      delay: 0,
      widthClass: 'w-[78%] sm:w-[68%]',
    },
    {
      id: 'yellow',
      color: '#F5B335',
      glow: 'rgba(245, 179, 53, 0.36)',
      delay: 0.045,
      widthClass: 'w-[86%] sm:w-[74%]',
    },
    {
      id: 'green',
      color: '#007A48',
      glow: 'rgba(0, 122, 72, 0.3)',
      delay: 0.09,
      widthClass: 'w-[78%] sm:w-[68%]',
    },
  ];

  return (
    <ScreenTransitionContext.Provider
      value={{
        isTransitioning: Boolean(sweep),
        direction,
        triggerTransition,
      }}
    >
      {children}

      {/* Frosted Glass Refraction Curtain + Three-Line Brand Sweep */}
      <AnimatePresence>
        {sweep && (
          <motion.div
            key={sweep.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: PQ_EASE }}
            aria-hidden="true"
            className="fixed inset-0 z-[60] pointer-events-auto flex flex-col items-center justify-center overflow-hidden select-none"
          >
            {/* Translucent frosted pearl-glass veil */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.85, 0.85, 0] }}
              transition={{ duration: 0.42, times: [0, 0.34, 0.6, 1], ease: PQ_EASE }}
              className="absolute inset-0 bg-[#F7F5F2]/75 backdrop-blur-md"
            />

            {/* Delicate moving glass prism reflection across screen */}
            <motion.div
              initial={{ x: isForward ? '-55%' : '55%', opacity: 0 }}
              animate={{ x: isForward ? '55%' : '-55%', opacity: [0, 0.7, 0] }}
              transition={{ duration: 0.4, ease: PQ_SWEEP_EASE }}
              className="absolute inset-y-0 w-[68%] pointer-events-none"
              style={{
                background:
                  'linear-gradient(112deg, transparent 15%, rgba(255,255,255,0.65) 45%, rgba(245,179,53,0.16) 53%, rgba(0,122,72,0.08) 60%, transparent 82%)',
              }}
            />

            {/* Three Parallel Slim Brand Light-Lines Sweeping Across the Glass Curtain */}
            <div className="relative z-10 w-full flex flex-col items-center gap-[9px]">
              {lines.map((line) => (
                <div key={line.id} className="w-full flex justify-center overflow-hidden h-[5px] items-center">
                  <motion.div
                    initial={{ x: lineStartX, opacity: 0.35 }}
                    animate={{ x: lineEndX, opacity: [0.4, 1, 1, 0.35] }}
                    transition={{
                      duration: 0.36,
                      delay: line.delay,
                      ease: PQ_SWEEP_EASE,
                    }}
                    className={`${line.widthClass} h-[3px] rounded-full will-change-transform`}
                    style={{
                      background: isForward
                        ? `linear-gradient(90deg, transparent 0%, ${line.color} 18%, ${line.color} 84%, transparent 100%)`
                        : `linear-gradient(270deg, transparent 0%, ${line.color} 18%, ${line.color} 84%, transparent 100%)`,
                      boxShadow: `0 0 12px ${line.glow}`,
                    }}
                  />
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </ScreenTransitionContext.Provider>
  );
};

interface PqDirectionalSwapProps {
  swapKey: string;
  direction?: TransitionDirection;
  className?: string;
  children: React.ReactNode;
}

/**
 * Layered glass unfolding with directional glide, subtle depth scale, and soft blur clear.
 */
export const PqDirectionalSwap: React.FC<PqDirectionalSwapProps> = ({
  swapKey,
  direction = 'forward',
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const enterX = direction === 'forward' ? 22 : -22;
  const exitX = direction === 'forward' ? -16 : 16;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={swapKey}
        initial={
          prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, x: enterX, scale: 0.985, filter: 'blur(4px)' }
        }
        animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
        exit={
          prefersReduced
            ? { opacity: 0 }
            : { opacity: 0, x: exitX, scale: 0.99, filter: 'blur(3px)' }
        }
        transition={{ duration: prefersReduced ? 0.14 : 0.3, ease: PQ_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

interface PqModalProps {
  open: boolean;
  onClose?: () => void;
  variant?: 'dialog' | 'sheet';
  ariaLabel?: string;
  children: React.ReactNode;
}

/**
 * Shared frosted glass backdrop + soft-blur unfolding dialog/sheet modal transition.
 */
export const PqModal: React.FC<PqModalProps> = ({
  open,
  onClose,
  variant = 'dialog',
  ariaLabel,
  children,
}) => {
  const prefersReduced = useReducedMotion();

  const cardInitial = prefersReduced
    ? { opacity: 0 }
    : variant === 'sheet'
      ? { opacity: 0, y: 28, scale: 0.985, filter: 'blur(4px)' }
      : { opacity: 0, y: 14, scale: 0.955, filter: 'blur(5px)' };

  const cardExit = prefersReduced
    ? { opacity: 0 }
    : variant === 'sheet'
      ? { opacity: 0, y: 20, scale: 0.99, filter: 'blur(3px)' }
      : { opacity: 0, y: 8, scale: 0.97, filter: 'blur(3px)' };

  return (
    <AnimatePresence>
      {open && (
        <div
          className={`fixed inset-0 z-50 flex justify-center ${
            variant === 'sheet'
              ? 'items-end sm:items-center p-0 sm:p-4'
              : 'items-center p-4'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: PQ_EASE }}
            onClick={onClose}
            className="fixed inset-0 pq-glass-backdrop"
            aria-hidden="true"
          />
          <motion.div
            initial={cardInitial}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={cardExit}
            transition={{ duration: prefersReduced ? 0.14 : 0.26, ease: PQ_EASE }}
            className="relative z-10 w-full flex justify-center pointer-events-none"
          >
            <div className="pointer-events-auto w-full flex justify-center">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface PqDrawerProps {
  open: boolean;
  onClose: () => void;
  ariaLabel?: string;
  children: React.ReactNode;
}

/**
 * Frosted glass slide-in side drawer with ambient blur backdrop.
 */
export const PqDrawer: React.FC<PqDrawerProps> = ({
  open,
  onClose,
  ariaLabel,
  children,
}) => {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: PQ_EASE }}
            onClick={onClose}
            className="fixed inset-0 pq-glass-backdrop"
            aria-hidden="true"
          />
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0.6, x: '100%', filter: 'blur(4px)' }}
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0.5, x: '100%', filter: 'blur(3px)' }}
            transition={{ duration: prefersReduced ? 0.14 : 0.28, ease: PQ_EASE }}
            className="relative z-10 h-full"
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface PqAccordionPanelProps {
  open: boolean;
  children: React.ReactNode;
}

/**
 * Smooth height, opacity, and soft blur unfold transition for FAQs and collapsible blocks.
 */
export const PqAccordionPanel: React.FC<PqAccordionPanelProps> = ({ open, children }) => {
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0, filter: 'blur(2px)' }}
          animate={{ opacity: 1, height: 'auto', filter: 'blur(0px)' }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0, filter: 'blur(2px)' }}
          transition={{ duration: prefersReduced ? 0.14 : 0.26, ease: PQ_EASE }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface PqTabSwapProps {
  swapKey: string;
  direction?: TransitionDirection;
  className?: string;
  children: React.ReactNode;
}

/**
 * Layered glass slide, micro-blur settle, and gentle scale transition when switching tabs, steps, or PQFTL sections.
 */
export const PqTabSwap: React.FC<PqTabSwapProps> = ({
  swapKey,
  direction = 'forward',
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const offset = direction === 'forward' ? 12 : -12;

  return (
    <AnimatePresence mode="wait" custom={offset} initial={false}>
      <motion.div
        key={swapKey}
        custom={offset}
        variants={{
          enter: (dx: number) =>
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, x: dx, y: 5, scale: 0.985, filter: 'blur(3px)' },
          center: {
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            filter: 'blur(0px)',
            transition: {
              duration: prefersReduced ? 0.12 : PQ_CATEGORY_ENTER_S,
              ease: PQ_EASE,
            },
          },
          exit: (dx: number) =>
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.08 } }
              : {
                  opacity: 0,
                  x: -dx * 0.65,
                  y: -3,
                  scale: 0.99,
                  filter: 'blur(2px)',
                  transition: {
                    duration: PQ_CATEGORY_EXIT_S,
                    ease: PQ_CATEGORY_EXIT_EASE,
                  },
                },
        }}
        initial="enter"
        animate="center"
        exit="exit"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

interface PqCategoryRevealProps {
  swapKey: string;
  direction?: TransitionDirection | number;
  className?: string;
  children: React.ReactNode;
}

/**
 * Smooth ~320ms layered glass unfolding reveal (110ms outgoing fold + 210ms incoming glass unfold)
 * for category switching across Family Takaful plans, comparison matrices, calculators, and sections.
 */
export const PqCategoryReveal: React.FC<PqCategoryRevealProps> = ({
  swapKey,
  direction = 1,
  className = '',
  children,
}) => {
  const prefersReduced = useReducedMotion();
  const dirSign =
    typeof direction === 'number' ? (direction >= 0 ? 1 : -1) : direction === 'forward' ? 1 : -1;

  return (
    <AnimatePresence mode="wait" custom={dirSign} initial={false}>
      <motion.div
        key={swapKey}
        custom={dirSign}
        variants={{
          enter: (dir: number) =>
            prefersReduced
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 0.972,
                  y: 7,
                  x: dir * 8,
                  filter: 'blur(3px)',
                  clipPath: 'inset(2.5% 1.2% 4.5% 1.2% round 24px)',
                },
          center: {
            opacity: 1,
            scale: 1,
            y: 0,
            x: 0,
            filter: 'blur(0px)',
            clipPath: 'inset(-12px -12px -16px -12px round 24px)',
            transition: {
              duration: prefersReduced ? 0.12 : PQ_CATEGORY_ENTER_S,
              ease: PQ_EASE,
            },
          },
          exit: (dir: number) =>
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.08 } }
              : {
                  opacity: 0,
                  scale: 0.98,
                  y: -4,
                  x: -dir * 6,
                  filter: 'blur(2.5px)',
                  clipPath: 'inset(1.5% 0.8% 3.5% 0.8% round 24px)',
                  transition: {
                    duration: PQ_CATEGORY_EXIT_S,
                    ease: PQ_CATEGORY_EXIT_EASE,
                  },
                },
        }}
        initial="enter"
        animate="center"
        exit="exit"
        className={`will-change-transform ${className}`}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

export interface PqSelectOption {
  value: string;
  label: string;
  subLabel?: string;
}

interface PqSelectProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: PqSelectOption[];
  className?: string;
  buttonClassName?: string;
}

/**
 * Animated accessible frosted-glass dropdown selector with smooth glass unfold menu.
 */
export const PqSelect: React.FC<PqSelectProps> = ({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  className = '',
  buttonClassName = '',
}) => {
  const [open, setOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${open ? 'z-50' : 'z-10'} ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 backdrop-blur-md transition-colors ${
          open
            ? 'border-[#A32035] bg-white/95 ring-2 ring-[#A32035]/12 shadow-sm'
            : 'border-[#E5E7EB]/85 bg-white/80 hover:border-[#A32035]/60'
        } ${buttonClassName}`}
      >
        <span className="truncate text-xs sm:text-sm font-medium text-[#1E2022]">
          {selectedOption?.label ?? ''}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#5C6066] shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-[#A32035]' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="listbox"
            aria-label={ariaLabel}
            initial={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -6, scale: 0.97, filter: 'blur(4px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReduced
                ? { opacity: 0 }
                : { opacity: 0, y: -4, scale: 0.98, filter: 'blur(3px)' }
            }
            transition={{ duration: prefersReduced ? 0.12 : 0.2, ease: PQ_EASE }}
            className="pq-glass-modal pq-fractal-facets absolute left-0 right-0 top-[calc(100%+6px)] z-50 rounded-2xl py-1.5 max-h-60 overflow-y-auto"
          >
            {options.map((opt) => {
              const selected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full min-h-[40px] px-3.5 py-2 text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-[#EAF3EE]/90 text-[#007A48] font-semibold'
                      : 'text-[#1E2022] hover:bg-white/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="truncate">{opt.label}</div>
                    {opt.subLabel && (
                      <div className="text-[11px] text-[#5C6066] truncate">{opt.subLabel}</div>
                    )}
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#007A48] shrink-0" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const PqStaggerGroup: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.045,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const PqStaggerItem: React.FC<{
  className?: string;
  children: React.ReactNode;
}> = ({ className = '', children }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 10, scale: 0.986 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.28, ease: PQ_EASE },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export interface PqFloatingCategoryOption<T extends string = string> {
  key: T;
  label: string;
  activeTextClass?: string;
  hoverTextClass?: string;
  accentColor?: string;
}

interface PqFloatingCategoryBarProps<T extends string = string> {
  options: readonly PqFloatingCategoryOption<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  layoutId: string;
  ariaLabel: string;
  centered?: boolean;
  className?: string;
}

/**
 * Single-line horizontal category bar with smooth mobile swipe and an elevated
 * Burgundy (#A32035) + Gold (#F5B335) floating indicator line suspended above a frosted track.
 */
export function PqFloatingCategoryBar<T extends string = string>({
  options,
  activeKey,
  onChange,
  layoutId,
  ariaLabel,
  centered = false,
  className = '',
}: PqFloatingCategoryBarProps<T>) {
  const prefersReduced = useReducedMotion();
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const handleSelect = (key: T) => {
    onChange(key);
    const btn = btnRefs.current[key];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  return (
    <div className={`w-full max-w-full overflow-x-auto no-scrollbar scroll-smooth [WebkitOverflowScrolling:touch] ${className}`}>
      <div className={centered ? 'min-w-full w-max flex justify-center' : 'w-max'}>
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="relative inline-flex flex-nowrap items-center gap-1 sm:gap-2 px-1 pt-0.5 pb-2.5 min-w-max"
      >
        {/* Frosted recessed glass track beneath all category tabs */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1 right-1 bottom-[4px] h-[2px] rounded-full bg-white/70 ring-1 ring-[#E5E7EB]/60"
        />

        {options.map((opt) => {
          const active = activeKey === opt.key;
          const barAccent = opt.accentColor ?? '#A32035';
          const activeText = opt.activeTextClass ?? 'text-[#A32035]';
          const hoverText = opt.hoverTextClass ?? 'hover:text-[#007A48]';

          return (
            <button
              key={opt.key}
              ref={(el) => {
                btnRefs.current[opt.key] = el;
              }}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelect(opt.key)}
              className={`relative min-h-[38px] px-2.5 sm:px-3.5 pt-1.5 pb-2 rounded-lg text-[11.5px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B335] ${
                active ? activeText : `text-[#5C6066] ${hoverText}`
              }`}
            >
              <span className="relative z-10 tracking-[0.01em]">{opt.label}</span>

              {active && (
                <motion.span
                  layoutId={layoutId}
                  transition={{
                    layout: {
                      duration: prefersReduced ? 0.1 : 0.3,
                      ease: PQ_SWEEP_EASE,
                    },
                  }}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1.5 right-1.5 -bottom-[1px] z-20 flex flex-col items-center will-change-transform"
                >
                  {/* Floating elevated Burgundy bar with warm Gold upper rim & soft aura */}
                  <motion.span
                    key={activeKey}
                    initial={prefersReduced ? false : { y: -1.5, scaleX: 0.92 }}
                    animate={{ y: 0, scaleX: 1 }}
                    transition={{ duration: prefersReduced ? 0.08 : 0.28, ease: PQ_EASE }}
                    className="relative block w-full h-[3.5px] rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${barAccent} 0%, #B8273E 50%, ${barAccent} 100%)`,
                      boxShadow:
                        '0 4px 10px -1px rgba(163, 32, 53, 0.34), 0 2px 6px rgba(245, 179, 53, 0.38), 0 1px 2px rgba(30, 32, 34, 0.14)',
                    }}
                  >
                    <span
                      className="absolute inset-x-1 top-0 h-[1px] rounded-full"
                      style={{
                        background:
                          'linear-gradient(90deg, rgba(245,179,53,0.45) 0%, #F5B335 50%, rgba(245,179,53,0.45) 100%)',
                      }}
                    />
                  </motion.span>
                  {/* Delicate suspended cast shadow on the surface track below */}
                  <span className="mt-[2px] block w-[82%] h-[2px] rounded-full bg-[#1E2022]/15 blur-[1.5px]" />
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
      </div>
    </div>
  );
}
