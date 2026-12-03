import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Play, Volume2, VolumeX } from './Pq3dIcons';

export const OFFICIAL_PQ_LOGO_SRC = '/assets/aistudio/logos-02_d97bc6f0.png';
export const OFFICIAL_PQ_ORNAMENT_SRC = '/assets/aistudio/elements-04-03_3fbb8977.png';
export const OFFICIAL_PQ_INTRO_VIDEO_SRC = '/assets/aistudio/pqftl_intro_2s.mp4';
export const SUPPLIED_INTRO_VIDEO_SRC = '/assets/aistudio/download__1__9f843428.mp4';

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
let cachedIntroVideoUrl: string | null = null;
let introVideoPreloadPromise: Promise<string> | null = null;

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

function preloadIntroVideo(): Promise<string> {
  if (typeof window === 'undefined') return Promise.resolve(OFFICIAL_PQ_INTRO_VIDEO_SRC);
  if (cachedIntroVideoUrl) return Promise.resolve(cachedIntroVideoUrl);
  if (introVideoPreloadPromise) return introVideoPreloadPromise;

  introVideoPreloadPromise = fetch(OFFICIAL_PQ_INTRO_VIDEO_SRC)
    .then((res) => (res.ok ? res.blob() : null))
    .then((blob) => {
      if (blob && blob.size > 0) {
        cachedIntroVideoUrl = URL.createObjectURL(blob);
        return cachedIntroVideoUrl;
      }
      return OFFICIAL_PQ_INTRO_VIDEO_SRC;
    })
    .catch(() => OFFICIAL_PQ_INTRO_VIDEO_SRC);

  return introVideoPreloadPromise;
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
  await Promise.all([preloadOrnamentImage(), getSeparatedLogoLayers(), preloadIntroVideo()]);
}

if (typeof window !== 'undefined') {
  void ensureLoadingAssetsReady();
}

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
  ringPeriodSec?: number;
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
  ringPeriodSec = 10,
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
                  duration: ringPeriodSec,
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
 * Exact 2-second vertical 9:16 Pak-Qatar Family Takaful opening video splash:
 * - Plays the silent fast-start 9:16 motion video tinted cleanly beneath a rich
 *   Pak-Qatar Yellow (#F5B335) silk backdrop with Burgundy (#A32035) light sheen
 *   and subtle Green (#007A48) edge depth (never a plain white background).
 * - Centers the full official Pak-Qatar logo prominently with ONLY the untouched
 *   circular ornamental ring rotating smoothly around the stationary emblem.
 * - Zero status bars, navigation bars, buttons, text overlays, or flicker.
 * - Transitions cleanly into the welcome screen right at 2.0 seconds.
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [videoSrc, setVideoSrc] = useState<string>(
    () => cachedIntroVideoUrl ?? OFFICIAL_PQ_INTRO_VIDEO_SRC
  );
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const [ringSize, setRingSize] = useState<number>(() => {
    if (typeof window === 'undefined') return 186;
    const minDim = Math.min(window.innerWidth, window.innerHeight * (9 / 16));
    return Math.round(Math.max(154, Math.min(208, minDim * 0.45)));
  });

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    onCompleteRef.current();
  }, []);

  useEffect(() => {
    void ensureLoadingAssetsReady();

    const handleResize = () => {
      const minDim = Math.min(window.innerWidth, window.innerHeight * (9 / 16));
      setRingSize(Math.round(Math.max(154, Math.min(208, minDim * 0.45))));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    completedRef.current = false;
    const durationMs = prefersReducedMotion ? 900 : 2000;
    timerRef.current = window.setTimeout(() => {
      finishIntro();
    }, durationMs);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [finishIntro, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const videoEl = videoRef.current;
    if (!videoEl) return;
    videoEl.currentTime = 0;
    void videoEl.play().catch(() => {
      // Fallback timer guarantees reliable navigation even if autoplay is blocked
    });
  }, [prefersReducedMotion, videoSrc]);

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0.94 } : false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.18 : 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-50 overflow-hidden select-none flex items-center justify-center bg-[#F5B335]"
      aria-label="Pak-Qatar Family Takaful"
    >
      {/* Rich Full-Viewport Pak-Qatar Yellow Silk & Burgundy Sheen Ground (No Plain White Flash) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 84% 18%, rgba(163, 32, 53, 0.28) 0%, transparent 52%), radial-gradient(circle at 16% 84%, rgba(0, 122, 72, 0.2) 0%, transparent 50%), linear-gradient(155deg, #F8C456 0%, #F5B335 55%, #D99214 100%)',
        }}
      />

      {/* Responsive Vertical 9:16 Full-Screen Opening Video Stage */}
      <div className="relative h-[100dvh] w-full sm:w-[min(100vw,calc(100dvh*9/16))] overflow-hidden flex items-center justify-center">
        {/* Layer 1: Exact 2-Second Silent 9:16 H.264 Video Backdrop */}
        {!prefersReducedMotion && (
          <video
            ref={videoRef}
            src={videoSrc}
            autoPlay
            muted
            playsInline
            preload="auto"
            onEnded={() => {
              const videoEl = videoRef.current;
              if (!videoEl || videoEl.currentTime >= 1.7) {
                finishIntro();
              }
            }}
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-multiply pointer-events-none select-none"
          />
        )}

        {/* Layer 2: Rich Pak-Qatar Yellow (#F5B335) Silk Wash + Subtle Burgundy (#A32035) Light Sheen */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(255, 240, 198, 0.84) 0%, rgba(245, 179, 53, 0.66) 46%, rgba(163, 32, 53, 0.24) 86%, rgba(0, 122, 72, 0.2) 100%)',
          }}
        />

        {/* Subtle Moving Studio Light Reflection Across 2 Seconds */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            className="absolute -inset-1/2 pointer-events-none will-change-transform"
            style={{
              background:
                'linear-gradient(120deg, transparent 36%, rgba(255, 248, 225, 0.36) 49%, rgba(163, 32, 53, 0.12) 54%, transparent 66%)',
            }}
            initial={{ x: '-35%', y: '-15%' }}
            animate={{ x: '35%', y: '15%' }}
            transition={{ duration: 2.0, ease: [0.22, 1, 0.36, 1] }}
          />
        )}

        {/* Layer 3: Prominent Centered Official Pak-Qatar Logo with Smoothly Rotating Untouched Ornamental Ring */}
        <motion.div
          className="relative z-10 flex items-center justify-center bg-transparent will-change-transform"
          initial={prefersReducedMotion ? false : { opacity: 0.92, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={
            prefersReducedMotion ? undefined : { duration: 0.65, ease: [0.16, 1, 0.3, 1] }
          }
        >
          <IslamicOrnamentalMotif size={ringSize} animate showWordmark ringPeriodSec={6} />
        </motion.div>
      </div>
    </motion.div>
  );
};

interface LaunchOpeningScreenProps {
  onComplete: () => void;
}

/**
 * Shared Pak-Qatar Family Takaful branded intro animation (~3.85s):
 * Used identically on App Launch, Successful Customer Login, and Successful Customer Logout.
 * 1. Full-screen Pak-Qatar brand background (#A32035, #F5B335, #007A48 — no glass panels or frames).
 * 2. Untouched original ornamental ring (`elements-04-03_3fbb8977.png`) starts small in the
 *    bottom-right corner and slowly zooms into view while rotating gently.
 * 3. Glides diagonally toward the exact center, gradually slowing both movement and rotation
 *    until it settles naturally at 0deg upright orientation.
 * 4. Smoothly fades in the stationary official Pak-Qatar Family Takaful logo directly against
 *    the background, holds briefly, then calls `onComplete`.
 */
export const LaunchOpeningScreen: React.FC<LaunchOpeningScreenProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [layers, setLayers] = useState<SeparatedLogoLayers | null>(() => cachedLogoLayers);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bgFacetLayerRef = useRef<HTMLDivElement | null>(null);
  const ringMoverRef = useRef<HTMLDivElement | null>(null);
  const ringSpinnerRef = useRef<HTMLDivElement | null>(null);
  const ringAuraRef = useRef<HTMLDivElement | null>(null);
  const centerLogoRef = useRef<HTMLImageElement | null>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    let active = true;
    void ensureLoadingAssetsReady();
    if (!layers) {
      void getSeparatedLogoLayers().then((res) => {
        if (active && res) setLayers(res);
      });
    }
    return () => {
      active = false;
    };
  }, [layers]);

  const [metrics, setMetrics] = useState(() => {
    if (typeof window === 'undefined') {
      return { stageW: 390, stageH: 844, ringSize: 176 };
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const stageW = vw >= 640 ? Math.min(vw, vh * (9 / 16)) : vw;
    const ringSize = Math.round(Math.max(152, Math.min(206, stageW * 0.45)));
    return { stageW, stageH: vh, ringSize };
  });

  useEffect(() => {
    const handleResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stageW = vw >= 640 ? Math.min(vw, vh * (9 / 16)) : vw;
      const ringSize = Math.round(Math.max(152, Math.min(206, stageW * 0.45)));
      setMetrics({ stageW, stageH: vh, ringSize });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const { stageW, stageH, ringSize } = metrics;
  const bottomWidth = Math.round(ringSize * (LOGO_BOTTOM_WIDTH / LOGO_CIRCLE_SIZE));
  const bottomHeight = Math.round(ringSize * (LOGO_BOTTOM_HEIGHT / LOGO_CIRCLE_SIZE));
  const wordmarkMarginTop = -Math.max(1, Math.round(ringSize * 0.008));

  // Center of the upper circle so the combined [ring + wordmark] lockup sits dead-center
  const finalCircleY = -Math.round((bottomHeight + wordmarkMarginTop) * 0.5);

  useEffect(() => {
    completedRef.current = false;

    const finish = () => {
      if (completedRef.current) return;
      completedRef.current = true;
      onCompleteRef.current();
    };

    if (prefersReducedMotion) {
      if (ringMoverRef.current) {
        ringMoverRef.current.style.transform = `translate3d(0px, ${finalCircleY}px, 0) scale(1)`;
        ringMoverRef.current.style.opacity = '1';
      }
      if (ringAuraRef.current) {
        ringAuraRef.current.style.transform = `translate3d(0px, ${finalCircleY}px, 0) scale(1.06)`;
        ringAuraRef.current.style.opacity = '0.7';
      }
      if (centerLogoRef.current) {
        centerLogoRef.current.style.opacity = '1';
        centerLogoRef.current.style.transform = 'scale(1)';
      }
      if (wordmarkWrapRef.current) {
        wordmarkWrapRef.current.style.opacity = '1';
        wordmarkWrapRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
      }
      const reducedTimer = window.setTimeout(finish, 1000);
      return () => window.clearTimeout(reducedTimer);
    }

    const startScale = 0.24;
    const cornerSettledScale = 0.58;
    const halfCornerRing = (ringSize * cornerSettledScale) / 2;
    const edgeMargin = Math.max(22, Math.round(stageW * 0.065));
    const startX = Math.max(48, Math.round(stageW / 2 - halfCornerRing - edgeMargin));
    const startY = Math.max(72, Math.round(stageH / 2 - halfCornerRing - edgeMargin));

    const TOTAL_MS = 3850;
    const FADE_IN_MS = 650;
    const TRAVEL_START_MS = 680;
    const TRAVEL_END_MS = 2500;
    const ZOOM_END_MS = 2500;
    const SETTLE_ROTATE_END_MS = 3050;
    const LOGO_REVEAL_START_MS = 2350;
    const LOGO_REVEAL_END_MS = 3100;

    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const startTime = performance.now();
    let rafId = 0;

    // Hard upper-bound fallback timer so app never stalls if backgrounded
    const safetyTimer = window.setTimeout(finish, TOTAL_MS + 180);

    const tick = (now: number) => {
      const elapsed = now - startTime;

      // 1. Gentle zoom into view from bottom-right corner, continuing smoothly toward center
      const ringOpacity = easeOutCubic(Math.min(1, elapsed / FADE_IN_MS));
      const zoomRaw = Math.min(1, elapsed / ZOOM_END_MS);
      const curScale = startScale + (1 - startScale) * easeInOutCubic(zoomRaw);

      // 2. Ring position: holds gently in bottom-right during initial zoom, then glides diagonally
      //    and decelerates smoothly as it approaches the center
      let curX = startX;
      let curY = startY;
      let travelProgress = 0;

      if (elapsed > TRAVEL_START_MS) {
        const travelRaw = Math.min(
          1,
          (elapsed - TRAVEL_START_MS) / (TRAVEL_END_MS - TRAVEL_START_MS)
        );
        travelProgress = Math.pow(easeInOutCubic(travelRaw), 0.78);
        const arcOffsetX = -Math.sin(travelRaw * Math.PI) * Math.min(20, stageW * 0.042);
        curX = startX * (1 - travelProgress) + arcOffsetX;
        curY = startY + (finalCircleY - startY) * travelProgress;
      }

      // 3. Slow, regal ring rotation: -210deg -> 0deg over ~3.05s with natural deceleration to rest
      const rotProgress = Math.min(1, elapsed / SETTLE_ROTATE_END_MS);
      const rotDeg = -210 * Math.pow(1 - rotProgress, 2.1);

      if (bgFacetLayerRef.current) {
        const parallaxX = (0.5 - travelProgress) * 12;
        const parallaxY = (0.5 - travelProgress) * 16;
        bgFacetLayerRef.current.style.transform = `translate3d(${parallaxX.toFixed(
          2
        )}px, ${parallaxY.toFixed(2)}px, 0) scale(1.04)`;
      }

      if (ringMoverRef.current) {
        ringMoverRef.current.style.opacity = ringOpacity.toFixed(3);
        ringMoverRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
          2
        )}px, 0) scale(${curScale.toFixed(4)})`;
      }
      if (ringSpinnerRef.current) {
        ringSpinnerRef.current.style.transform = `rotate(${rotDeg.toFixed(2)}deg)`;
      }
      if (ringAuraRef.current) {
        const auraOpacity = ringOpacity * (0.45 + 0.35 * travelProgress);
        ringAuraRef.current.style.opacity = auraOpacity.toFixed(3);
        ringAuraRef.current.style.transform = `translate3d(${curX.toFixed(2)}px, ${curY.toFixed(
          2
        )}px, 0) scale(${(curScale * 1.08).toFixed(4)})`;
      }

      // 4. Official Pak-Qatar logo smooth fade-in once ring settles in center
      const logoProgress = Math.max(
        0,
        Math.min(1, (elapsed - LOGO_REVEAL_START_MS) / (LOGO_REVEAL_END_MS - LOGO_REVEAL_START_MS))
      );
      const logoEase = easeOutCubic(logoProgress);
      const logoScale = 0.96 + 0.04 * logoEase;
      const wordmarkY = 6 * (1 - logoEase);

      if (centerLogoRef.current) {
        centerLogoRef.current.style.opacity = logoEase.toFixed(3);
        centerLogoRef.current.style.transform = `scale(${logoScale.toFixed(4)})`;
      }
      if (wordmarkWrapRef.current) {
        wordmarkWrapRef.current.style.opacity = logoEase.toFixed(3);
        wordmarkWrapRef.current.style.transform = `translate3d(0px, ${wordmarkY.toFixed(
          2
        )}px, 0) scale(${logoScale.toFixed(4)})`;
      }

      if (elapsed < TOTAL_MS) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        window.clearTimeout(safetyTimer);
        finish();
      }
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
    };
  }, [finalCircleY, prefersReducedMotion, ringSize, stageH, stageW]);

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden select-none flex items-center justify-center bg-[#005130]"
      aria-label="Pak-Qatar Family Takaful"
    >
      {/* Outer Ambient Pak-Qatar Emerald, Burgundy & Gold Silk Ground */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 84% 14%, rgba(163, 32, 53, 0.44) 0%, transparent 52%), radial-gradient(circle at 14% 86%, rgba(0, 122, 72, 0.5) 0%, transparent 56%), linear-gradient(155deg, #F6C04A 0%, #F5B335 46%, #B4740F 100%)',
        }}
      />

      {/* Responsive Vertical 9:16 Opening Presentation Stage */}
      <div
        ref={stageRef}
        className="relative h-[100dvh] w-full sm:w-[min(100vw,calc(100dvh*9/16))] overflow-hidden flex items-center justify-center"
      >
        {/* Base Chromatic Silk Ground (#F5B335 center warmth + #A32035 & #007A48 ambient corners) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 47%, rgba(255, 246, 222, 0.92) 0%, rgba(248, 198, 92, 0.72) 48%, rgba(163, 32, 53, 0.28) 84%, rgba(0, 122, 72, 0.32) 100%)',
          }}
        />

        {/* Soft Full-Viewport Shariah-Conscious Geometric Lattice & Chromatic Atmosphere (No Glass Cards/Edges) */}
        <div
          ref={bgFacetLayerRef}
          aria-hidden="true"
          className="absolute -inset-6 pointer-events-none will-change-transform"
        >
          <div
            className="absolute inset-0 opacity-85"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'128\' height=\'128\' viewBox=\'0 0 128 128\' fill=\'none\'%3E%3Cpath d=\'M64 4L81.5 46.5L124 64L81.5 81.5L64 124L46.5 81.5L4 64L46.5 46.5L64 4Z\' stroke=\'%23FFFFFF\' stroke-opacity=\'0.22\' stroke-width=\'0.9\'/%3E%3Crect x=\'28\' y=\'28\' width=\'72\' height=\'72\' stroke=\'%23007A48\' stroke-opacity=\'0.09\' stroke-width=\'0.8\'/%3E%3Crect x=\'28\' y=\'28\' width=\'72\' height=\'72\' transform=\'rotate(45 64 64)\' stroke=\'%23A32035\' stroke-opacity=\'0.085\' stroke-width=\'0.8\'/%3E%3Ccircle cx=\'64\' cy=\'64\' r=\'18\' stroke=\'%23FFFFFF\' stroke-opacity=\'0.2\' stroke-width=\'0.75\'/%3E%3C/svg%3E")',
              backgroundSize: '128px 128px',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 86% 14%, rgba(163, 32, 53, 0.16) 0%, transparent 45%), radial-gradient(circle at 14% 86%, rgba(0, 122, 72, 0.18) 0%, transparent 48%)',
            }}
          />
        </div>

        {/* Soft Warm Radial Light Behind Moving Ring (Borderless Atmosphere Only) */}
        <div
          ref={ringAuraRef}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 pointer-events-none will-change-transform"
          style={{
            width: Math.round(ringSize * 1.55),
            height: Math.round(ringSize * 1.55),
            marginLeft: -Math.round((ringSize * 1.55) / 2),
            marginTop: -Math.round((ringSize * 1.55) / 2),
            background:
              'radial-gradient(circle, rgba(255, 251, 240, 0.62) 0%, rgba(245, 179, 53, 0.18) 44%, rgba(0, 122, 72, 0.06) 64%, transparent 74%)',
            opacity: 0,
          }}
        />

        {/* Animated Pak-Qatar Ornamental Ring & Coaxial Center Logo Directly Against Background */}
        <div
          ref={ringMoverRef}
          className="absolute left-1/2 top-1/2 will-change-transform pointer-events-none"
          style={{
            width: ringSize,
            height: ringSize,
            marginLeft: -Math.round(ringSize / 2),
            marginTop: -Math.round(ringSize / 2),
            opacity: prefersReducedMotion ? 1 : 0,
          }}
        >
          {/* Untouched Official Circular Ornamental Ring Rotating Slowly Around True Pivot */}
          <div
            ref={ringSpinnerRef}
            className="relative w-full h-full will-change-transform"
            style={{
              transformOrigin: '50% 50%',
              filter: 'drop-shadow(0 2px 6px rgba(30, 32, 34, 0.15))',
            }}
          >
            <img
              src={OFFICIAL_PQ_ORNAMENT_SRC}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              style={{
                position: 'absolute',
                width: ORNAMENT_IMG_WIDTH_PCT,
                height: ORNAMENT_IMG_HEIGHT_PCT,
                maxWidth: 'none',
                left: ORNAMENT_IMG_LEFT_PCT,
                top: ORNAMENT_IMG_TOP_PCT,
              }}
              className="pointer-events-none select-none"
            />
          </div>

          {/* Official Pak-Qatar Center Calligraphy Fading In Coaxially When Ring Settles */}
          {layers && (
            <img
              ref={centerLogoRef}
              src={layers.centerUrl}
              alt="Pak-Qatar Family Takaful"
              referrerPolicy="no-referrer"
              style={{ opacity: prefersReducedMotion ? 1 : 0 }}
              className="absolute inset-0 w-full h-full object-contain pointer-events-none select-none will-change-transform"
            />
          )}
        </div>

        {/* Official Pak-Qatar Green/Burgundy Ribbons & Wordmark Fading In Below Settled Ring */}
        {layers && (
          <div
            ref={wordmarkWrapRef}
            className="absolute left-1/2 top-1/2 pointer-events-none select-none will-change-transform"
            style={{
              width: bottomWidth,
              height: bottomHeight,
              marginLeft: -Math.round(bottomWidth / 2),
              marginTop: finalCircleY + Math.round(ringSize / 2) + wordmarkMarginTop,
              opacity: prefersReducedMotion ? 1 : 0,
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

interface ReferenceIntroVideoScreenProps {
  onNext: () => void;
}

export const ReferenceIntroVideoScreen: React.FC<ReferenceIntroVideoScreenProps> = ({
  onNext,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onNextRef = useRef(onNext);
  onNextRef.current = onNext;

  const [isMuted, setIsMuted] = useState(true);
  const [videoReady, setVideoReady] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const [playbackBlocked, setPlaybackBlocked] = useState(false);
  const fallbackTriggeredRef = useRef(false);

  const triggerGracefulFallback = useCallback(() => {
    if (fallbackTriggeredRef.current) return;
    fallbackTriggeredRef.current = true;
    onNextRef.current();
  }, []);

  const attemptPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.defaultMuted = true;
    video.muted = true;
    const playPromise = video.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          setPlaybackBlocked(false);
        })
        .catch(() => {
          setPlaybackBlocked(true);
        });
    }
  }, []);

  const toggleSound = useCallback(() => {
    const video = videoRef.current;
    const nextMuted = !isMuted;
    if (video) {
      video.defaultMuted = nextMuted;
      video.muted = nextMuted;
      if (!nextMuted && video.paused) {
        void video.play().catch(() => {});
      }
    }
    setIsMuted(nextMuted);
  }, [isMuted]);

  useEffect(() => {
    attemptPlayback();
    // Safety watchdog: if video metadata/frame never loads within 7s, fall back gracefully to Welcome
    const stallTimer = window.setTimeout(() => {
      const video = videoRef.current;
      if (!video || (video.readyState < 2 && video.currentTime === 0 && !video.ended)) {
        triggerGracefulFallback();
      }
    }, 7000);
    return () => window.clearTimeout(stallTimer);
  }, [attemptPlayback, triggerGracefulFallback]);

  return (
    <div
      className="relative w-full min-h-[100dvh] h-[100dvh] overflow-hidden bg-[#3B0712] flex items-center justify-center"
      style={{
        backgroundImage:
          'radial-gradient(circle at 50% 42%, #781527 0%, #4F0B18 62%, #2D050D 100%)',
      }}
    >
      <div className="relative h-[100dvh] w-full sm:w-[min(100vw,calc(100dvh*9/16))] flex items-center justify-center">
        {/* Subtle visible branded layer while the first video frame buffers */}
        {!videoReady && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col items-center justify-center px-6 pointer-events-none select-none"
          >
            <img
              src={OFFICIAL_PQ_LOGO_SRC}
              alt=""
              referrerPolicy="no-referrer"
              className="h-24 w-auto object-contain opacity-80 drop-shadow-md"
            />
          </div>
        )}

        <video
          ref={videoRef}
          src={SUPPLIED_INTRO_VIDEO_SRC}
          autoPlay
          muted={isMuted}
          playsInline
          preload="auto"
          disablePictureInPicture
          controlsList="nodownload noplaybackrate"
          aria-label="Pak-Qatar Family Takaful Introduction"
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onPlay={() => {
            setVideoReady(true);
            setPlaybackBlocked(false);
          }}
          onEnded={() => setVideoEnded(true)}
          onError={triggerGracefulFallback}
          className={`relative z-10 w-full h-full object-contain block select-none pointer-events-none transition-opacity duration-200 ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <AnimatePresence>
          {!videoEnded && !playbackBlocked && (
            <motion.button
              key="pqfs-video-sound-toggle"
              type="button"
              onClick={toggleSound}
              aria-label={isMuted ? 'Unmute intro audio' : 'Mute intro audio'}
              title={isMuted ? 'Unmute sound' : 'Mute sound'}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 z-20 w-10 h-10 rounded-full bg-[#3B0712]/70 hover:bg-[#A32035]/90 backdrop-blur-md border border-white/25 text-white shadow-[0_8px_20px_-6px_rgba(0,0,0,0.5)] flex items-center justify-center transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-[18px] h-[18px] text-white" />
              ) : (
                <Volume2 className="w-[18px] h-[18px] text-white" />
              )}
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {playbackBlocked && !videoEnded && (
            <motion.div
              key="pqfs-video-tap-play"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-black/25 backdrop-blur-[2px]"
            >
              <button
                type="button"
                onClick={attemptPlayback}
                className="min-h-[52px] px-6 rounded-full bg-[#A32035] hover:bg-[#8E1B2E] active:scale-[0.98] text-white font-sans font-semibold text-sm tracking-wide border border-white/30 shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)] inline-flex items-center gap-2.5 transition-all"
              >
                <Play className="w-4 h-4 text-white" />
                <span>Play Introduction</span>
              </button>
              <button
                type="button"
                onClick={triggerGracefulFallback}
                className="min-h-[40px] px-4 text-xs font-sans font-medium tracking-wider uppercase text-white/85 hover:text-white underline underline-offset-4"
              >
                Continue to Welcome
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {videoEnded && (
            <motion.div
              key="pqfs-intro-next-cta"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 18, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{
                duration: prefersReducedMotion ? 0.18 : 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="absolute inset-x-0 bottom-5 sm:bottom-7 pb-safe z-20 flex justify-center px-6"
            >
              <button
                type="button"
                onClick={onNext}
                className="min-h-[48px] px-9 rounded-full bg-[#A32035] hover:bg-[#8E1B2E] active:scale-[0.98] text-white font-sans font-semibold text-sm tracking-[0.16em] uppercase border border-white/25 shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)] inline-flex items-center justify-center gap-2.5 transition-all"
              >
                <span>NEXT</span>
                <ArrowRight className="w-4 h-4 text-white" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
