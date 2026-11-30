import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export const OFFICIAL_PQ_LOGO_SRC = '/assets/aistudio/logos-02_d97bc6f0.png';
export const OFFICIAL_PQ_ORNAMENT_SRC = '/assets/aistudio/elements-04-03_3fbb8977.png';

/**
 * Exact measured native geometry of `/assets/aistudio/elements-04-03_3fbb8977.png` (3205 x 2983):
 * - Outer circular ring bounds: x [310..3022], y [95..2807] -> 2713 x 2713 circle
 * - True geometric ring center in canvas: (1666, 1451) -> (51.98%, 48.64%)
 * Rendering with these exact ratios preserves the original ring asset 100% untouched,
 * unstretched, and coaxially centered when rotated smoothly around its true pivot.
 */
const ORNAMENT_IMG_WIDTH_PCT = '118.135%'; // 3205 / 2713 * 100
const ORNAMENT_IMG_HEIGHT_PCT = '109.952%'; // 2983 / 2713 * 100
const ORNAMENT_IMG_LEFT_PCT = '-11.426%'; // -310 / 2713 * 100
const ORNAMENT_IMG_TOP_PCT = '-3.502%'; // -95 / 2713 * 100
const ORNAMENT_ORIGIN = '51.98% 48.64%';

/**
 * Exact measured native geometry of `/assets/aistudio/logos-02_d97bc6f0.png` (754 x 681):
 * - Upper ring circle bounds: x [212..543], y [30..362] -> 332 x 332, center (165.5, 166)
 * - Clean zero-pixel radial gap between center green Pak-Qatar calligraphy and static dots at r = 101..104
 * - Clean zero-pixel horizontal gap below circle at y = 363..367
 * - Bottom official green/burgundy ribbons + "PAK-QATAR FAMILY TAKAFUL" wordmark: x [34..722], y [366..636] -> 688 x 270
 */
const LOGO_CIRCLE_SX = 212;
const LOGO_CIRCLE_SY = 30;
const LOGO_CIRCLE_SIZE = 332;
const LOGO_CIRCLE_CENTER_X = 165.5;
const LOGO_CIRCLE_CENTER_Y = 166;
const LOGO_CENTER_CUTOFF_RADIUS = 103;
const LOGO_CIRCLE_MAX_ORIG_Y = 363;

const LOGO_BOTTOM_SX = 34;
const LOGO_BOTTOM_SY = 366;
const LOGO_BOTTOM_WIDTH = 688;
const LOGO_BOTTOM_HEIGHT = 270;

interface SeparatedLogoLayers {
  centerUrl: string;
  bottomBrandUrl: string;
}

let cachedLogoLayers: SeparatedLogoLayers | null = null;
let logoLayersPromise: Promise<SeparatedLogoLayers | null> | null = null;
let ornamentPreloadPromise: Promise<void> | null = null;

function createCanvasFromImageData(
  width: number,
  height: number,
  data: Uint8ClampedArray
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  const imgData = ctx.createImageData(width, height);
  imgData.data.set(data);
  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

function preloadOrnamentImage(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();
  if (ornamentPreloadPromise) return ornamentPreloadPromise;

  ornamentPreloadPromise = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = OFFICIAL_PQ_ORNAMENT_SRC;
  });

  return ornamentPreloadPromise;
}

export function getSeparatedLogoLayers(): Promise<SeparatedLogoLayers | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (cachedLogoLayers) return Promise.resolve(cachedLogoLayers);
  if (logoLayersPromise) return logoLayersPromise;

  logoLayersPromise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const srcCanvas = document.createElement('canvas');
        srcCanvas.width = img.naturalWidth || 754;
        srcCanvas.height = img.naturalHeight || 681;
        const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
        if (!srcCtx) {
          logoLayersPromise = null;
          resolve(null);
          return;
        }
        srcCtx.drawImage(img, 0, 0);

        // 1. Extract exact fixed green Pak-Qatar calligraphy inside the upper circle
        const circlePixels = srcCtx.getImageData(
          LOGO_CIRCLE_SX,
          LOGO_CIRCLE_SY,
          LOGO_CIRCLE_SIZE,
          LOGO_CIRCLE_SIZE
        ).data;
        const centerData = new Uint8ClampedArray(circlePixels.length);

        for (let py = 0; py < LOGO_CIRCLE_SIZE; py++) {
          const origY = LOGO_CIRCLE_SY + py;
          if (origY > LOGO_CIRCLE_MAX_ORIG_Y) continue;
          const dy = py - LOGO_CIRCLE_CENTER_Y;

          for (let px = 0; px < LOGO_CIRCLE_SIZE; px++) {
            const idx = (py * LOGO_CIRCLE_SIZE + px) * 4;
            const alpha = circlePixels[idx + 3];
            if (alpha === 0) continue;

            const dist = Math.hypot(px - LOGO_CIRCLE_CENTER_X, dy);
            if (dist < LOGO_CENTER_CUTOFF_RADIUS) {
              centerData[idx] = circlePixels[idx];
              centerData[idx + 1] = circlePixels[idx + 1];
              centerData[idx + 2] = circlePixels[idx + 2];
              centerData[idx + 3] = alpha;
            }
          }
        }

        // 2. Extract exact bottom ribbons + "PAK-QATAR FAMILY TAKAFUL" wordmark
        const bottomPixels = srcCtx.getImageData(
          LOGO_BOTTOM_SX,
          LOGO_BOTTOM_SY,
          LOGO_BOTTOM_WIDTH,
          LOGO_BOTTOM_HEIGHT
        ).data;

        const result: SeparatedLogoLayers = {
          centerUrl: createCanvasFromImageData(LOGO_CIRCLE_SIZE, LOGO_CIRCLE_SIZE, centerData),
          bottomBrandUrl: createCanvasFromImageData(
            LOGO_BOTTOM_WIDTH,
            LOGO_BOTTOM_HEIGHT,
            bottomPixels
          ),
        };

        if (result.centerUrl && result.bottomBrandUrl) {
          cachedLogoLayers = result;
          resolve(result);
        } else {
          logoLayersPromise = null;
          resolve(null);
        }
      } catch {
        logoLayersPromise = null;
        resolve(null);
      }
    };
    img.onerror = () => {
      logoLayersPromise = null;
      resolve(null);
    };
    img.src = OFFICIAL_PQ_LOGO_SRC;
  });

  return logoLayersPromise;
}

export async function ensureLoadingAssetsReady(): Promise<void> {
  await Promise.all([preloadOrnamentImage(), getSeparatedLogoLayers()]);
}

if (typeof window !== 'undefined') {
  void ensureLoadingAssetsReady();
}

interface ConcentricDotRingSpec {
  radius: number;
  count: number;
  dotRadius: number;
  color: string;
  opacity: number;
}

const SPLASH_DOT_RINGS: ConcentricDotRingSpec[] = [
  { radius: 56, count: 16, dotRadius: 2.5, color: '#FFFDF8', opacity: 0.94 },
  { radius: 82, count: 22, dotRadius: 2.9, color: '#007A48', opacity: 0.92 },
  { radius: 110, count: 28, dotRadius: 3.3, color: '#A32035', opacity: 0.92 },
  { radius: 140, count: 34, dotRadius: 3.7, color: '#FFFDF8', opacity: 0.9 },
  { radius: 172, count: 40, dotRadius: 4.1, color: '#007A48', opacity: 0.88 },
  { radius: 206, count: 48, dotRadius: 4.5, color: '#A32035', opacity: 0.86 },
  { radius: 242, count: 56, dotRadius: 4.9, color: '#FFFDF8', opacity: 0.84 },
];

/**
 * Clean, video-free Pak-Qatar geometric dotted atmosphere used behind in-app loaders.
 */
const PakQatarEmblemBackdrop: React.FC = () => {
  const subtleRings = useMemo(
    () =>
      [
        { radius: 120, count: 24, dotRadius: 2.2, color: '#007A48', opacity: 0.14 },
        { radius: 166, count: 32, dotRadius: 2.5, color: '#F5B335', opacity: 0.24 },
        { radius: 214, count: 40, dotRadius: 2.8, color: '#A32035', opacity: 0.13 },
      ].map((ring) => ({
        ...ring,
        dots: Array.from({ length: ring.count }, (_, idx) => {
          const angle = (idx / ring.count) * Math.PI * 2;
          return {
            cx: 240 + Math.cos(angle) * ring.radius,
            cy: 240 + Math.sin(angle) * ring.radius,
          };
        }),
      })),
    []
  );

  return (
    <div
      className="absolute inset-0 overflow-hidden bg-[#F7F5F2] pointer-events-none select-none"
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(245, 179, 53, 0.14) 0%, rgba(0, 122, 72, 0.055) 44%, rgba(247, 245, 242, 0.98) 78%)',
        }}
      />
      <svg
        viewBox="0 0 480 480"
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(125vw,680px)] h-[min(125vw,680px)] opacity-90"
        fill="none"
      >
        <rect
          x="196"
          y="196"
          width="88"
          height="88"
          stroke="#A32035"
          strokeOpacity="0.1"
          strokeWidth="1.25"
        />
        {subtleRings.map((ring) => (
          <g key={ring.radius}>
            {ring.dots.map((dot, idx) => (
              <circle
                key={idx}
                cx={dot.cx}
                cy={dot.cy}
                r={ring.dotRadius}
                fill={ring.color}
                fillOpacity={ring.opacity}
              />
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
};

interface LogoProps {
  variant?: 'splash' | 'full' | 'medium' | 'compact';
  className?: string;
}

export const PakQatarLogo: React.FC<LogoProps> = ({ variant = 'full', className = '' }) => {
  const sizeClasses: Record<NonNullable<LogoProps['variant']>, string> = {
    splash: 'h-28 sm:h-32',
    full: 'h-16 sm:h-20',
    medium: 'h-12 sm:h-14',
    compact: 'h-9 sm:h-10',
  };

  const paddingClasses: Record<NonNullable<LogoProps['variant']>, string> = {
    splash: 'p-2',
    full: 'p-1.5',
    medium: 'p-1',
    compact: 'py-0.5 px-1',
  };

  return (
    <div
      className={`inline-flex items-center justify-center bg-transparent select-none shrink-0 ${paddingClasses[variant]} ${className}`}
    >
      <img
        src={OFFICIAL_PQ_LOGO_SRC}
        alt="Pak-Qatar Family Takaful"
        referrerPolicy="no-referrer"
        className={`${sizeClasses[variant]} w-auto max-w-full object-contain block`}
      />
    </div>
  );
};

interface OrnamentProps {
  size?: number;
  animate?: boolean;
  showWordmark?: boolean;
  className?: string;
}

/**
 * Official Pak-Qatar Family Takaful emblem reveal:
 * - Uses the exact supplied circular ornamental ring (`/assets/aistudio/elements-04-03_3fbb8977.png`)
 *   without any distortion, recolouring, filter, or redesign.
 * - Keeps the official Pak-Qatar calligraphy & wordmark fixed and crisp in the center/below.
 * - Animates ONLY the surrounding circular ornamental ring with smooth continuous rotation.
 */
export const IslamicOrnamentalMotif: React.FC<OrnamentProps> = ({
  size = 180,
  animate = true,
  showWordmark = true,
  className = '',
}) => {
  const [layers, setLayers] = useState<SeparatedLogoLayers | null>(() => cachedLogoLayers);
  const prefersReducedMotion = useReducedMotion();
  const shouldAnimate = animate && !prefersReducedMotion;

  useEffect(() => {
    let active = true;
    if (!layers) {
      void getSeparatedLogoLayers().then((res) => {
        if (active && res) setLayers(res);
      });
    }
    return () => {
      active = false;
    };
  }, [layers]);

  const bottomWidth = Math.round(size * (LOGO_BOTTOM_WIDTH / LOGO_CIRCLE_SIZE));
  const bottomHeight = Math.round(size * (LOGO_BOTTOM_HEIGHT / LOGO_CIRCLE_SIZE));

  if (!layers) {
    return (
      <div
        className={`relative inline-flex items-center justify-center bg-transparent select-none ${className}`}
        style={{ width: bottomWidth, minHeight: size }}
      >
        <img
          src={OFFICIAL_PQ_LOGO_SRC}
          alt="Pak-Qatar Family Takaful"
          referrerPolicy="no-referrer"
          className="w-full h-auto object-contain block"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center bg-transparent select-none ${className}`}
    >
      {/* Fixed official center logo coaxially framed inside the untouched rotating ornamental ring */}
      <div
        className="relative shrink-0 bg-transparent overflow-visible"
        style={{ width: size, height: size }}
      >
        <motion.img
          src={OFFICIAL_PQ_ORNAMENT_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          animate={shouldAnimate ? { rotate: 360 } : undefined}
          transition={
            shouldAnimate
              ? {
                  duration: 10,
                  repeat: Infinity,
                  ease: 'linear',
                }
              : undefined
          }
          style={{
            position: 'absolute',
            width: ORNAMENT_IMG_WIDTH_PCT,
            height: ORNAMENT_IMG_HEIGHT_PCT,
            maxWidth: 'none',
            left: ORNAMENT_IMG_LEFT_PCT,
            top: ORNAMENT_IMG_TOP_PCT,
            transformOrigin: ORNAMENT_ORIGIN,
          }}
          className="pointer-events-none select-none will-change-transform"
        />

        <img
          src={layers.centerUrl}
          alt="Pak-Qatar Family Takaful"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none"
        />
      </div>

      {/* Official green/burgundy ribbons and "PAK-QATAR FAMILY TAKAFUL" wordmark fixed below */}
      {showWordmark && (
        <div
          className="relative shrink-0 bg-transparent pointer-events-none select-none"
          style={{
            width: bottomWidth,
            height: bottomHeight,
            marginTop: -Math.max(1, Math.round(size * 0.008)),
          }}
        >
          <img
            src={layers.bottomBrandUrl}
            alt="Pak-Qatar Family Takaful"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain block"
          />
        </div>
      )}
    </div>
  );
};

interface NavigationLoadingOverlayProps {
  visible: boolean;
}

/**
 * Video-free branded loading overlay using the official Pak-Qatar emblem & untouched rotating ring.
 */
export const NavigationLoadingOverlay: React.FC<NavigationLoadingOverlayProps> = ({ visible }) => {
  useEffect(() => {
    void ensureLoadingAssetsReady();
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pqfs-nav-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#F7F5F2]/88 backdrop-blur-lg flex flex-col items-center justify-center px-6 text-center overflow-hidden"
          role="status"
          aria-live="polite"
          aria-label="Loading screen"
        >
          <PakQatarEmblemBackdrop />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.98, filter: 'blur(3px)' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 pq-glass-modal pq-fractal-facets rounded-3xl px-8 py-7 flex items-center justify-center"
          >
            <IslamicOrnamentalMotif size={172} animate className="relative z-10" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

interface SplashScreenProps {
  onComplete: () => void;
}

/**
 * 3-second vertical 9:16 Pak-Qatar motion graphics opening experience:
 * - Warm Pak-Qatar gold (#F5B335) stage with concentric circular dot rings (#007A48, #A32035, #FFFDF8)
 *   surrounding a crisp thin central square outline (#A32035).
 * - Smoothly settles, then zooms and sweeps toward the bottom-right corner expanding beyond the screen edges.
 * - Crossfades seamlessly to clean pearl-white (#F7F5F2) while revealing the exact official Pak-Qatar logo
 *   and untouched continuously rotating circular ornamental ring in the upper-centre area.
 * - Zero status bars, navigation bars, buttons, or text overlays; auto-transitions into the app.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [ringSize, setRingSize] = useState<number>(() => {
    if (typeof window === 'undefined') return 184;
    const minDim = Math.min(window.innerWidth, window.innerHeight * (9 / 16));
    return Math.round(Math.max(152, Math.min(204, minDim * 0.44)));
  });

  useEffect(() => {
    void ensureLoadingAssetsReady();

    const handleResize = () => {
      const minDim = Math.min(window.innerWidth, window.innerHeight * (9 / 16));
      setRingSize(Math.round(Math.max(152, Math.min(204, minDim * 0.44))));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const durationMs = prefersReducedMotion ? 1200 : 3500;
    const timer = window.setTimeout(() => {
      onComplete();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [onComplete, prefersReducedMotion]);

  const computedRings = useMemo(
    () =>
      SPLASH_DOT_RINGS.map((ring) => ({
        ...ring,
        dots: Array.from({ length: ring.count }, (_, idx) => {
          const angle = (idx / ring.count) * Math.PI * 2;
          return {
            cx: 225 + Math.cos(angle) * ring.radius,
            cy: 400 + Math.sin(angle) * ring.radius,
          };
        }),
      })),
    []
  );

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none flex items-center justify-center bg-[#F5B335]"
      aria-label="Pak-Qatar Family Takaful"
    >
      {/* Synchronized outer viewport background transition from Pak-Qatar Gold (#F5B335) to Pearl (#F7F5F2) */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 bg-[#F7F5F2] pointer-events-none"
        initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
        animate={{ opacity: 1 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.25 }
            : { duration: 0.8, delay: 1.6, ease: [0.33, 1, 0.68, 1] }
        }
      />

      {/* Vertical 9:16 motion graphics stage */}
      <div className="relative h-[100dvh] w-full sm:w-[min(100vw,calc(100dvh*9/16))] overflow-hidden flex items-center justify-center">
        {/* Stage warm Pak-Qatar Gold base */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 46%, #F8BE4B 0%, #F5B335 58%, #E6A122 100%)',
          }}
        />

        {/* Subtle burgundy & green ambient depth during opening */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 82% 86%, rgba(163, 32, 53, 0.14) 0%, transparent 52%), radial-gradient(circle at 18% 16%, rgba(0, 122, 72, 0.12) 0%, transparent 48%)',
          }}
        />

        {/* Smooth pearl-white reveal surface as concentric rings sweep away */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #F7F5F2 68%, #F2EFE9 100%)',
          }}
          initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
          animate={{ opacity: 1 }}
          transition={
            prefersReducedMotion
              ? { duration: 0.25 }
              : { duration: 0.8, delay: 1.6, ease: [0.33, 1, 0.68, 1] }
          }
        />

        {/* Opening Motion Graphics: thin central square + concentric dotted rings zooming & sweeping bottom-right */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none will-change-transform"
            initial={{ scale: 0.84, x: '0%', y: '0%', rotate: -6, opacity: 1 }}
            animate={{
              scale: [0.84, 1.0, 1.05, 4.4],
              x: ['0%', '0%', '2%', '44%'],
              y: ['0%', '0%', '2%', '38%'],
              rotate: [-6, 0, 8, 28],
              opacity: [1, 1, 1, 0],
            }}
            transition={{
              duration: 2.45,
              times: [0, 0.22, 0.3, 1],
              ease: [0.42, 0, 0.22, 1],
            }}
          >
            <svg viewBox="0 0 450 800" className="w-full h-full" fill="none">
              {/* Thin center square outline in Pak-Qatar Burgundy */}
              <rect
                x="201"
                y="376"
                width="48"
                height="48"
                stroke="#A32035"
                strokeWidth="1.75"
                strokeOpacity="0.95"
              />
              {/* Subtle inner precision hairline square in Pak-Qatar Green */}
              <rect
                x="208"
                y="383"
                width="34"
                height="34"
                stroke="#007A48"
                strokeWidth="1"
                strokeOpacity="0.55"
              />

              {/* Concentric rings of evenly spaced circular dots */}
              {computedRings.map((ring) => (
                <g key={ring.radius}>
                  {ring.dots.map((dot, idx) => (
                    <circle
                      key={idx}
                      cx={dot.cx}
                      cy={dot.cy}
                      r={ring.dotRadius}
                      fill={ring.color}
                      fillOpacity={ring.opacity}
                    />
                  ))}
                </g>
              ))}
            </svg>
          </motion.div>
        )}

        {/* Upper-centre official Pak-Qatar logo reveal with untouched continuously rotating ornamental ring */}
        <div className="relative z-10 -translate-y-8 sm:-translate-y-10 flex items-center justify-center bg-transparent">
          <motion.div
            className="flex items-center justify-center bg-transparent will-change-transform"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={
              prefersReducedMotion
                ? { duration: 0.3 }
                : { duration: 0.72, delay: 1.78, ease: [0.16, 1, 0.3, 1] }
            }
          >
            <IslamicOrnamentalMotif size={ringSize} animate showWordmark />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

interface ProcessingOverlayProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
}

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({
  visible,
  title = 'Processing Your Request',
  subtitle = 'Verifying Shariah-compliant transaction details securely...',
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="pqfs-processing-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#F7F5F2]/85 backdrop-blur-lg flex flex-col items-center justify-center px-6 text-center overflow-hidden"
          role="status"
          aria-live="polite"
        >
          <PakQatarEmblemBackdrop />

          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.96, filter: 'blur(5px)' }
            }
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 8, scale: 0.97, filter: 'blur(3px)' }
            }
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 pq-glass-modal pq-fractal-facets rounded-3xl px-7 py-7 max-w-sm w-full flex flex-col items-center"
          >
            <IslamicOrnamentalMotif size={156} animate className="relative z-10" />
            <div className="mt-5 pt-4 border-t border-black/10 w-full">
              <h2 className="text-lg font-semibold text-[#1E2022]">{title}</h2>
              <p className="mt-1 text-sm text-[#5C6066]">{subtitle}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
