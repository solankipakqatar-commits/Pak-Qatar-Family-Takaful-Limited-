import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  HeartPulse,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { FamilyProductCategory, TakafulProduct } from '../types/pqfs';
import { TAKAFUL_PRODUCTS } from '../data/pqfsData';
import { PqFloatingCategoryBar } from './MotionPrimitives';

const REFERENCE_DIAL_IMAGE = '/assets/aistudio/Always_Remember_Your_Afterlife__9a147a72.jpg';

const CX = 220;
const CY = 220;
const R_DIAL = 216;
const R_WHITE_RIM = 211;
const R_WEDGE_OUTER = 209;
const R_WEDGE_INNER = 142;
const R_TICK_OUTER = 208;
const R_TICK_INNER = 200;

export function ProductIcon({
  iconKey,
  className = 'w-5 h-5',
}: {
  iconKey: TakafulProduct['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'graduation':
      return <GraduationCap className={className} />;
    case 'landmark':
      return <Landmark className={className} />;
    case 'heart':
      return <HeartPulse className={className} />;
    case 'briefcase':
      return <Briefcase className={className} />;
    case 'building':
      return <Building2 className={className} />;
  }
}

function normalizeDeg(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

function polarToCartesian(cx: number, cy: number, radius: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function buildWedgePath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number
): string {
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  const oStart = polarToCartesian(cx, cy, outerR, startDeg);
  const oEnd = polarToCartesian(cx, cy, outerR, endDeg);
  const iEnd = polarToCartesian(cx, cy, innerR, endDeg);
  const iStart = polarToCartesian(cx, cy, innerR, startDeg);

  return [
    `M ${oStart.x.toFixed(2)} ${oStart.y.toFixed(2)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${oEnd.x.toFixed(2)} ${oEnd.y.toFixed(2)}`,
    `L ${iEnd.x.toFixed(2)} ${iEnd.y.toFixed(2)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${iStart.x.toFixed(2)} ${iStart.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function buildTextArcPath(
  cx: number,
  cy: number,
  radius: number,
  startDeg: number,
  endDeg: number,
  reverseDirection: boolean
): string {
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;
  const p1 = polarToCartesian(cx, cy, radius, reverseDirection ? endDeg : startDeg);
  const p2 = polarToCartesian(cx, cy, radius, reverseDirection ? startDeg : endDeg);
  const sweepFlag = reverseDirection ? 0 : 1;
  return `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${radius} ${radius} 0 ${largeArc} ${sweepFlag} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
}

function splitIntoBalancedLines(name: string, productCount: number): string[] {
  const clean = name.trim();
  const words = clean.split(/\s+/);
  if (words.length <= 1) return [clean];

  const singleLineBudget = productCount <= 3 ? 22 : productCount <= 6 ? 15 : 12;
  if (clean.length <= singleLineBudget) return [clean];

  const useThreeLines = productCount > 6 && words.length >= 4 && clean.length > 23;

  if (!useThreeLines) {
    let bestSplit = 1;
    let bestScore = Infinity;
    for (let i = 1; i < words.length; i++) {
      const first = words.slice(0, i).join(' ');
      const second = words.slice(i).join(' ');
      const maxLen = Math.max(first.length, second.length);
      const diff = Math.abs(first.length - second.length);
      const orphanPenalty = first === '&' || second === '&' ? 40 : 0;
      const score = maxLen * 3 + diff + orphanPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestSplit = i;
      }
    }
    return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
  }

  let bestI = 1;
  let bestJ = 2;
  let bestScore = Infinity;
  for (let i = 1; i < words.length - 1; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const l1 = words.slice(0, i).join(' ');
      const l2 = words.slice(i, j).join(' ');
      const l3 = words.slice(j).join(' ');
      const maxLen = Math.max(l1.length, l2.length, l3.length);
      const minLen = Math.min(l1.length, l2.length, l3.length);
      const orphanPenalty =
        l1 === '&' || l2 === '&' || l3 === '&' ? 40 : l1.length <= 2 || l3.length <= 2 ? 12 : 0;
      const score = maxLen * 4 + (maxLen - minLen) + orphanPenalty;
      if (score < bestScore) {
        bestScore = score;
        bestI = i;
        bestJ = j;
      }
    }
  }

  return [
    words.slice(0, bestI).join(' '),
    words.slice(bestI, bestJ).join(' '),
    words.slice(bestJ).join(' '),
  ];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function nearestIndexFromWheelAngle(wheelDeg: number, count: number): number {
  if (count <= 0) return 0;
  const step = 360 / count;
  const rawIdx = Math.round(-wheelDeg / step);
  return ((rawIdx % count) + count) % count;
}

/**
 * Adapts ONLY the warm orange/red circular floor around the man in the uploaded
 * reference image into luminance-matched Pak-Qatar Green (#007A48), preserving
 * his white shirt, dark hair, dark trousers/shoes, and mobile phone with a soft
 * radial feather edge blending smoothly into the #007A48 inner dial circle.
 */
function useGreenAdaptedReferenceFigure(): string | null {
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = REFERENCE_DIAL_IMAGE;

    img.onload = () => {
      if (cancelled) return;
      try {
        const srcW = img.naturalWidth || 469;
        const srcH = img.naturalHeight || 464;
        const cropSize = Math.round(Math.min(srcW, srcH) * 0.48);
        const cropX = Math.round(srcW * 0.49 - cropSize * 0.52);
        const cropY = Math.round(srcH * 0.49 - cropSize * 0.48);

        const canvas = document.createElement('canvas');
        canvas.width = cropSize;
        canvas.height = cropSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(img, cropX, cropY, cropSize, cropSize, 0, 0, cropSize, cropSize);
        const imageData = ctx.getImageData(0, 0, cropSize, cropSize);
        const data = imageData.data;

        const half = cropSize / 2;
        const innerFadeR = half * 0.6;
        const outerFadeR = half * 0.96;
        const refFloorLum = 0.43;

        for (let y = 0; y < cropSize; y++) {
          for (let x = 0; x < cropSize; x++) {
            const idx = (y * cropSize + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            const warmDelta = r - b;
            const orangeRatio = r - g;
            const maxC = Math.max(r, g, b);
            const minC = Math.min(r, g, b);
            const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

            const handDx = x - cropSize * 0.625;
            const handDy = y - cropSize * 0.51;
            const nearHands = Math.hypot(handDx, handDy) < cropSize * 0.085 && maxC > 135 && sat < 0.52;

            let floorBlend = 0;
            if (!nearHands && warmDelta > 16 && sat > 0.24 && (orangeRatio > 14 || r > g * 1.15)) {
              const satWeight = Math.min(1, Math.max(0, (sat - 0.24) / 0.34));
              const warmWeight = Math.min(1, Math.max(0, (warmDelta - 16) / 48));
              floorBlend = Math.min(1, satWeight * warmWeight * 1.25);
            }

            if (floorBlend > 0.01) {
              const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
              const toneScale = Math.max(0.42, Math.min(1.18, lum / refFloorLum));
              const targetR = Math.round(0 * toneScale);
              const targetG = Math.min(255, Math.round(122 * toneScale));
              const targetB = Math.min(255, Math.round(72 * toneScale));

              data[idx] = Math.round(r * (1 - floorBlend) + targetR * floorBlend);
              data[idx + 1] = Math.round(g * (1 - floorBlend) + targetG * floorBlend);
              data[idx + 2] = Math.round(b * (1 - floorBlend) + targetB * floorBlend);
            }

            const dist = Math.hypot(x - half, y - half);
            if (dist > innerFadeR) {
              const edgeT = Math.min(1, Math.max(0, (dist - innerFadeR) / (outerFadeR - innerFadeR)));
              const fadeAlpha = 1 - edgeT * edgeT * (3 - 2 * edgeT);
              data[idx + 3] = Math.round(data[idx + 3] * fadeAlpha);
            }
          }
        }

        ctx.putImageData(imageData, 0, 0);
        setProcessedUrl(canvas.toDataURL('image/png'));
      } catch {
        setProcessedUrl(null);
      }
    };

    return () => {
      cancelled = true;
    };
  }, []);

  return processedUrl;
}

interface TakafulWheelProps {
  category?: FamilyProductCategory;
  onCategoryChange?: (category: FamilyProductCategory) => void;
  onSelectProduct: (product: TakafulProduct) => void;
}

export const TakafulWheel: React.FC<TakafulWheelProps> = ({
  category: controlledCategory,
  onCategoryChange,
  onSelectProduct,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const uid = useId().replace(/:/g, '');
  const greenFigureUrl = useGreenAdaptedReferenceFigure();

  const [internalCategory, setInternalCategory] = useState<FamilyProductCategory>('all');
  const activeCategory = controlledCategory ?? internalCategory;

  // Strictly verified PQFTL Family Takaful plans only (zero PQGTL / General Takaful entries)
  const products = useMemo(() => {
    const pqftlOnly = TAKAFUL_PRODUCTS.filter((p) => p.entity === 'family');
    if (activeCategory === 'all') return pqftlOnly;
    return pqftlOnly.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const stepDeg = 360 / Math.max(1, products.length);

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [wheelAngle, setWheelAngle] = useState(0);
  const wheelAngleRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const dialContainerRef = useRef<HTMLDivElement | null>(null);
  const lastDragEndedAtRef = useRef<number>(0);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    lastAngle: number;
    lastTime: number;
    velocityDegPerMs: number;
    totalTravelDeg: number;
  }>({
    active: false,
    moved: false,
    lastAngle: 0,
    lastTime: 0,
    velocityDegPerMs: 0,
    totalTravelDeg: 0,
  });

  const cancelAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => () => cancelAnimation(), [cancelAnimation]);

  useEffect(() => {
    cancelAnimation();
    wheelAngleRef.current = 0;
    setWheelAngle(0);
    setSelectedIndex(0);
  }, [activeCategory, cancelAnimation]);

  const handleCategorySelect = (nextCat: FamilyProductCategory) => {
    if (onCategoryChange) {
      onCategoryChange(nextCat);
    } else {
      setInternalCategory(nextCat);
    }
  };

  const safeSelectedIndex = Math.min(selectedIndex, Math.max(0, products.length - 1));
  const activeProduct = products[safeSelectedIndex] ?? products[0];

  const targetArrowWorldDeg = safeSelectedIndex * stepDeg + wheelAngle;
  const [arrowAngle, setArrowAngle] = useState(0);
  const arrowAngleRef = useRef(0);
  const arrowRafRef = useRef<number | null>(null);

  useEffect(() => {
    arrowAngleRef.current = 0;
    setArrowAngle(0);
  }, [activeCategory]);

  useEffect(() => {
    if (prefersReducedMotion) {
      arrowAngleRef.current = targetArrowWorldDeg;
      setArrowAngle(targetArrowWorldDeg);
      return;
    }

    if (arrowRafRef.current !== null) {
      window.cancelAnimationFrame(arrowRafRef.current);
      arrowRafRef.current = null;
    }

    let lastNow = performance.now();
    const stepArrow = (now: number) => {
      const dt = Math.min(32, Math.max(4, now - lastNow));
      lastNow = now;

      const cur = arrowAngleRef.current;
      const shortestDelta = ((targetArrowWorldDeg - cur + 540) % 360) - 180;

      if (Math.abs(shortestDelta) <= 0.15) {
        arrowAngleRef.current = targetArrowWorldDeg;
        setArrowAngle(targetArrowWorldDeg);
        arrowRafRef.current = null;
        return;
      }

      const next = cur + shortestDelta * Math.min(1, dt * 0.022);
      arrowAngleRef.current = next;
      setArrowAngle(next);
      arrowRafRef.current = window.requestAnimationFrame(stepArrow);
    };

    arrowRafRef.current = window.requestAnimationFrame(stepArrow);
    return () => {
      if (arrowRafRef.current !== null) {
        window.cancelAnimationFrame(arrowRafRef.current);
        arrowRafRef.current = null;
      }
    };
  }, [prefersReducedMotion, targetArrowWorldDeg]);

  const animateWheelToAngle = useCallback(
    (targetAngle: number, targetIdx: number, durationMs = 440) => {
      cancelAnimation();
      const startAngle = wheelAngleRef.current;
      const diff = targetAngle - startAngle;

      if (prefersReducedMotion || Math.abs(diff) < 0.05) {
        wheelAngleRef.current = targetAngle;
        setWheelAngle(targetAngle);
        setSelectedIndex(targetIdx);
        return;
      }

      const startTime = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = easeOutCubic(t);
        const nextAngle = startAngle + diff * eased;
        wheelAngleRef.current = nextAngle;
        setWheelAngle(nextAngle);
        setSelectedIndex(nearestIndexFromWheelAngle(nextAngle, products.length));

        if (t < 1) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          rafRef.current = null;
          wheelAngleRef.current = targetAngle;
          setWheelAngle(targetAngle);
          setSelectedIndex(targetIdx);
        }
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [cancelAnimation, prefersReducedMotion, products.length]
  );

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      const normalizedTarget = ((targetIdx % products.length) + products.length) % products.length;
      const desiredMod = -normalizedTarget * stepDeg;
      const current = wheelAngleRef.current;
      let shortestDiff = normalizeDeg(desiredMod - current);
      if (shortestDiff > 180) shortestDiff -= 360;
      const targetAngle = current + shortestDiff;
      animateWheelToAngle(targetAngle, normalizedTarget, 460);
    },
    [animateWheelToAngle, products.length, stepDeg]
  );

  const stepBy = useCallback(
    (delta: -1 | 1) => {
      const nextIdx = (safeSelectedIndex + delta + products.length) % products.length;
      const current = wheelAngleRef.current;
      const snappedBase = Math.round(current / stepDeg) * stepDeg;
      const targetAngle = snappedBase - delta * stepDeg;
      animateWheelToAngle(targetAngle, nextIdx, 400);
    },
    [animateWheelToAngle, products.length, safeSelectedIndex, stepDeg]
  );

  const getPointerClockAngle = (clientX: number, clientY: number) => {
    const el = dialContainerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const degFromRight = (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
    return normalizeDeg(degFromRight + 90);
  };

  const launchInertiaAndSnap = useCallback(
    (initialVelocity: number) => {
      cancelAnimation();

      if (prefersReducedMotion) {
        const snapStep = Math.round(wheelAngleRef.current / stepDeg) * stepDeg;
        const snapIdx = nearestIndexFromWheelAngle(snapStep, products.length);
        wheelAngleRef.current = snapStep;
        setWheelAngle(snapStep);
        setSelectedIndex(snapIdx);
        return;
      }

      let vel = Math.max(-1.4, Math.min(1.4, initialVelocity));
      let lastNow = performance.now();

      const coastTick = (now: number) => {
        const dt = Math.min(32, Math.max(4, now - lastNow));
        lastNow = now;

        vel *= Math.pow(0.925, dt / 16.67);
        const nextAngle = wheelAngleRef.current + vel * dt;
        wheelAngleRef.current = nextAngle;
        setWheelAngle(nextAngle);
        setSelectedIndex(nearestIndexFromWheelAngle(nextAngle, products.length));

        if (Math.abs(vel) > 0.045) {
          rafRef.current = window.requestAnimationFrame(coastTick);
        } else {
          rafRef.current = null;
          const snapAngle = Math.round(nextAngle / stepDeg) * stepDeg;
          const snapIdx = nearestIndexFromWheelAngle(snapAngle, products.length);
          animateWheelToAngle(snapAngle, snapIdx, 300);
        }
      };

      if (Math.abs(vel) > 0.05) {
        rafRef.current = window.requestAnimationFrame(coastTick);
      } else {
        const snapAngle = Math.round(wheelAngleRef.current / stepDeg) * stepDeg;
        const snapIdx = nearestIndexFromWheelAngle(snapAngle, products.length);
        animateWheelToAngle(snapAngle, snapIdx, 280);
      }
    },
    [animateWheelToAngle, cancelAnimation, prefersReducedMotion, products.length, stepDeg]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-dial-cta="true"]')) return;
    cancelAnimation();
    const angle = getPointerClockAngle(e.clientX, e.clientY);
    dragRef.current = {
      active: true,
      moved: false,
      lastAngle: angle,
      lastTime: performance.now(),
      velocityDegPerMs: 0,
      totalTravelDeg: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;

    const now = performance.now();
    const angle = getPointerClockAngle(e.clientX, e.clientY);
    let delta = angle - d.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;

    const dt = Math.max(1, now - d.lastTime);
    const instantVel = delta / dt;
    d.velocityDegPerMs = d.velocityDegPerMs * 0.6 + instantVel * 0.4;
    d.lastAngle = angle;
    d.lastTime = now;
    d.totalTravelDeg += Math.abs(delta);

    if (!d.moved && d.totalTravelDeg > 5) {
      d.moved = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture issues on synthetic pointer events
      }
    }

    if (d.moved) {
      const nextAngle = wheelAngleRef.current + delta;
      wheelAngleRef.current = nextAngle;
      setWheelAngle(nextAngle);
      setSelectedIndex(nearestIndexFromWheelAngle(nextAngle, products.length));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const wasMoved = d.moved;
    const releaseVel = d.velocityDegPerMs;
    d.active = false;
    d.moved = false;
    setIsDragging(false);

    if (wasMoved) {
      lastDragEndedAtRef.current = performance.now();
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
      launchInertiaAndSnap(releaseVel);
    }
  };

  const handleSpokeTap = (idx: number) => {
    if (dragRef.current.moved || performance.now() - lastDragEndedAtRef.current < 140) return;
    if (idx === safeSelectedIndex) {
      onSelectProduct(products[idx]);
    } else {
      rotateToIndex(idx);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelectProduct(activeProduct);
    }
  };

  const pqftlAll = useMemo(
    () => TAKAFUL_PRODUCTS.filter((p) => p.entity === 'family'),
    []
  );
  const savingsCount = pqftlAll.filter((p) => p.category === 'savings-retirement').length;
  const healthCount = pqftlAll.filter((p) => p.category === 'health-group').length;

  const arcFontSize = products.length <= 3 ? 13.4 : products.length <= 6 ? 12.6 : 11.8;
  const halfLabelSpan = products.length <= 3 ? stepDeg * 0.42 : stepDeg * 0.46;

  return (
    <section
      aria-label="Interactive 360-degree Pak-Qatar Green Family Takaful Product Dial"
      className="w-full min-w-0 flex flex-col items-center"
    >
      {/* Category Filter Tabs */}
      <div className="w-full flex justify-center mb-4">
        <PqFloatingCategoryBar
          centered
          ariaLabel="Family Takaful Plan Categories"
          layoutId="wheel-category-float"
          activeKey={activeCategory}
          onChange={handleCategorySelect}
          options={[
            {
              key: 'all',
              label: `All Family Plans (${pqftlAll.length})`,
              activeTextClass: 'text-[#A32035]',
              hoverTextClass: 'hover:text-[#007A48]',
              accentColor: '#A32035',
            },
            {
              key: 'savings-retirement',
              label: `Savings & Retirement (${savingsCount})`,
              activeTextClass: 'text-[#A32035]',
              hoverTextClass: 'hover:text-[#007A48]',
              accentColor: '#A32035',
            },
            {
              key: 'health-group',
              label: `Health & Group (${healthCount})`,
              activeTextClass: 'text-[#007A48]',
              hoverTextClass: 'hover:text-[#A32035]',
              accentColor: '#007A48',
            },
          ]}
        />
      </div>

      {/* Helper Guidance & Tabular Plan Counter */}
      <div className="w-full max-w-[492px] flex items-center justify-between gap-2 text-xs text-[#5C6066] mb-3 px-1">
        <span>Drag to rotate 360° · Tap highlighted Burgundy plan for details</span>
        <span className="tabular-nums font-bold text-[#1E2022]">
          {safeSelectedIndex + 1} / {products.length}
        </span>
      </div>

      {/* Overhead #007A48 Green Reference Dial with Burgundy (#A32035) Active Highlight & Center Man */}
      <div
        ref={dialContainerRef}
        tabIndex={0}
        role="slider"
        aria-label="Pak-Qatar Family Takaful 360-degree Circular Dial"
        aria-valuemin={1}
        aria-valuemax={products.length}
        aria-valuenow={safeSelectedIndex + 1}
        aria-valuetext={activeProduct.name}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative w-full max-w-[364px] sm:max-w-[454px] lg:max-w-[496px] aspect-square rounded-full p-1.5 sm:p-2 bg-[#006139] shadow-[0_20px_46px_-14px_rgba(0,66,39,0.45)] touch-none select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A32035] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        <svg viewBox="0 0 440 440" className="relative z-10 w-full h-full overflow-visible">
          <defs>
            {/* Subtle Pak-Qatar Green (#007A48) Floor Gradient Matching Reference Composition */}
            <radialGradient id={`${uid}-pq-green-floor`} cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#008E54" />
              <stop offset="48%" stopColor="#007A48" />
              <stop offset="88%" stopColor="#00643B" />
              <stop offset="100%" stopColor="#005632" />
            </radialGradient>

            {/* Luminous Pearl-Gold Highlight Spotlight for Active Burgundy (#A32035) Product Name */}
            <radialGradient id={`${uid}-active-highlight`} cx="50%" cy="50%" r="58%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
              <stop offset="62%" stopColor="#FFFBF0" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#FDF0CC" stopOpacity="0.98" />
            </radialGradient>

            <filter id={`${uid}-outer-rim-glow`} x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="0" stdDeviation="2.2" floodColor="#FFFFFF" floodOpacity="0.4" />
            </filter>

            <filter id={`${uid}-label-shadow`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="1" stdDeviation="1.1" floodColor="#002414" floodOpacity="0.58" />
            </filter>

            <filter id={`${uid}-arrow-glow`} x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#001F12" floodOpacity="0.45" />
            </filter>

            {/* Curved TextArc Paths for Every Rotating Sector */}
            {products.map((product, idx) => {
              const centerDeg = idx * stepDeg;
              const worldDeg = normalizeDeg(centerDeg + wheelAngle);
              const flipBottom = worldDeg > 95 && worldDeg < 265;
              const lines = splitIntoBalancedLines(product.name, products.length);
              const startDeg = centerDeg - halfLabelSpan;
              const endDeg = centerDeg + halfLabelSpan;

              if (lines.length === 1) {
                return (
                  <path
                    key={`${product.id}-arc-single`}
                    id={`${uid}-arc-${idx}-0`}
                    d={buildTextArcPath(CX, CY, flipBottom ? 182 : 176, startDeg, endDeg, flipBottom)}
                  />
                );
              }

              if (lines.length === 2) {
                return (
                  <React.Fragment key={`${product.id}-arcs-two`}>
                    <path
                      id={`${uid}-arc-${idx}-0`}
                      d={buildTextArcPath(CX, CY, flipBottom ? 174 : 187, startDeg, endDeg, flipBottom)}
                    />
                    <path
                      id={`${uid}-arc-${idx}-1`}
                      d={buildTextArcPath(CX, CY, flipBottom ? 191 : 170, startDeg, endDeg, flipBottom)}
                    />
                  </React.Fragment>
                );
              }

              return (
                <React.Fragment key={`${product.id}-arcs-three`}>
                  <path
                    id={`${uid}-arc-${idx}-0`}
                    d={buildTextArcPath(CX, CY, flipBottom ? 171 : 193, startDeg, endDeg, flipBottom)}
                  />
                  <path
                    id={`${uid}-arc-${idx}-1`}
                    d={buildTextArcPath(CX, CY, flipBottom ? 185.5 : 178, startDeg, endDeg, flipBottom)}
                  />
                  <path
                    id={`${uid}-arc-${idx}-2`}
                    d={buildTextArcPath(CX, CY, flipBottom ? 200 : 163, startDeg, endDeg, flipBottom)}
                  />
                </React.Fragment>
              );
            })}
          </defs>

          {/* Primary #007A48 Green Circular Dial Field */}
          <circle cx={CX} cy={CY} r={R_DIAL} fill={`url(#${uid}-pq-green-floor)`} />

          {/* Concentric Inner Circular Divisions Matching Attached Reference */}
          <circle
            cx={CX}
            cy={CY}
            r={R_WEDGE_INNER}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.14"
            strokeWidth="1"
          />
          <circle
            cx={CX}
            cy={CY}
            r={104}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.09"
            strokeWidth="1"
          />
          <circle
            cx={CX}
            cy={CY}
            r={68}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.08"
            strokeWidth="1"
          />

          {/* Rotating Circular Ring: Burgundy Active Sector, Divider Ticks & Curved White Names */}
          <g transform={`rotate(${wheelAngle.toFixed(2)} ${CX} ${CY})`}>
            {products.map((product, idx) => {
              const centerDeg = idx * stepDeg;
              const startDeg = centerDeg - stepDeg / 2;
              const endDeg = centerDeg + stepDeg / 2;
              const isSelected = idx === safeSelectedIndex;
              const nextIsSelected = ((idx + 1) % products.length) === safeSelectedIndex;
              const isDividerBright = isSelected || nextIsSelected;

              const wedgePath = buildWedgePath(
                CX,
                CY,
                R_WEDGE_INNER,
                R_WEDGE_OUTER,
                startDeg,
                endDeg
              );

              const tickInner = polarToCartesian(CX, CY, R_TICK_INNER, endDeg);
              const tickOuter = polarToCartesian(CX, CY, R_TICK_OUTER, endDeg);
              const sepInner = polarToCartesian(CX, CY, R_WEDGE_INNER + 2, endDeg);
              const sepOuter = polarToCartesian(CX, CY, R_TICK_INNER - 2, endDeg);

              const activeRimArc = isSelected
                ? buildTextArcPath(CX, CY, R_WHITE_RIM, startDeg + 1, endDeg - 1, false)
                : '';

              const activeInnerGoldArc = isSelected
                ? buildTextArcPath(CX, CY, R_WEDGE_INNER + 1, startDeg + 1.5, endDeg - 1.5, false)
                : '';

              const lines = splitIntoBalancedLines(product.name, products.length);

              return (
                <g
                  key={product.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSpokeTap(idx);
                  }}
                  className="cursor-pointer group"
                >
                  {/* Radial Sector Hit Target & High-Contrast Active Highlight */}
                  <path
                    d={wedgePath}
                    fill={
                      isSelected
                        ? `url(#${uid}-active-highlight)`
                        : 'rgba(255, 255, 255, 0.001)'
                    }
                    stroke={isSelected ? '#F5B335' : 'none'}
                    strokeWidth={isSelected ? 1.4 : 0}
                    strokeOpacity={isSelected ? 0.85 : 0}
                    className={
                      isSelected ? '' : 'transition-colors duration-150 group-hover:fill-white/8'
                    }
                  />

                  {/* Subtle Yellow (#F5B335) Inner Accent Arc on Selected Sector */}
                  {isSelected && (
                    <path
                      d={activeInnerGoldArc}
                      fill="none"
                      stroke="#F5B335"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Burgundy (#A32035) Active Outer Rim Highlight Arc */}
                  {isSelected && (
                    <path
                      d={activeRimArc}
                      fill="none"
                      stroke="#A32035"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  )}

                  {/* Subtle Sector Boundary Hairline (Clear of All Product Labels) */}
                  <line
                    x1={sepInner.x}
                    y1={sepInner.y}
                    x2={sepOuter.x}
                    y2={sepOuter.y}
                    stroke={isDividerBright ? '#F5B335' : '#FFFFFF'}
                    strokeOpacity={isDividerBright ? 0.55 : 0.16}
                    strokeWidth={isDividerBright ? 1.4 : 1}
                    strokeLinecap="round"
                  />

                  {/* Crisp Divider Tick Mark Around Outer Ring */}
                  <line
                    x1={tickInner.x}
                    y1={tickInner.y}
                    x2={tickOuter.x}
                    y2={tickOuter.y}
                    stroke={isDividerBright ? '#F5B335' : '#FFFFFF'}
                    strokeOpacity={isDividerBright ? 1 : 0.58}
                    strokeWidth={isDividerBright ? 2.6 : 1.7}
                    strokeLinecap="round"
                  />

                  {/* Curved Gill Sans Product Name Following Circular Ring */}
                  {lines.map((line, lineIdx) => (
                    <text
                      key={lineIdx}
                      fill={isSelected ? '#A32035' : '#FFFFFF'}
                      fillOpacity={1}
                      fontSize={
                        isSelected
                          ? lines.length === 1
                            ? arcFontSize + 0.9
                            : arcFontSize + 0.5
                          : lines.length === 1
                          ? arcFontSize + 0.4
                          : arcFontSize
                      }
                      fontWeight={isSelected ? 600 : 500}
                      filter={isSelected ? undefined : `url(#${uid}-label-shadow)`}
                      style={{
                        fontFamily:
                          '"Gill Sans", "Gill Sans MT", "Cabin", -apple-system, BlinkMacSystemFont, sans-serif',
                        letterSpacing: '0.012em',
                      }}
                    >
                      <textPath
                        href={`#${uid}-arc-${idx}-${lineIdx}`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {line}
                      </textPath>
                    </text>
                  ))}
                </g>
              );
            })}
          </g>

          {/* Clean Outer White Circular Border */}
          <circle
            cx={CX}
            cy={CY}
            r={R_WHITE_RIM}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeOpacity="0.92"
            filter={`url(#${uid}-outer-rim-glow)`}
            className="pointer-events-none"
          />

          {/* Stationary Photographic Man From Reference Image Centered in Upper-Mid Inner Circle */}
          {greenFigureUrl && (
            <image
              href={greenFigureUrl}
              x={CX - 80}
              y={CY - 102}
              width="160"
              height="160"
              preserveAspectRatio="xMidYMid meet"
              className="pointer-events-none"
            />
          )}

          {/* Smoothly Animated Burgundy (#A32035) & Yellow (#F5B335) Directional Arrow Tracking Active Product */}
          <g
            transform={`rotate(${arrowAngle.toFixed(2)} ${CX} ${CY})`}
            filter={`url(#${uid}-arrow-glow)`}
            className="pointer-events-none"
          >
            <line
              x1={CX}
              y1={CY - 106}
              x2={CX}
              y2={CY - 122}
              stroke="#F5B335"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d={`M ${CX} ${CY - 140} L ${CX + 9.5} ${CY - 120} L ${CX} ${CY - 124.5} L ${CX - 9.5} ${CY - 120} Z`}
              fill="#A32035"
              stroke="#F5B335"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
          </g>
        </svg>

        {/* Compact Integrated Product Box Inside the Circular Dial (Below Center Man) */}
        <div className="pointer-events-none absolute inset-x-0 top-[56.5%] flex justify-center z-20 px-3">
          <div
            data-dial-cta="true"
            aria-live="polite"
            className="pointer-events-auto w-full max-w-[162px] sm:max-w-[196px] rounded-xl bg-white/92 backdrop-blur-md border-[1.5px] border-[#007A48]/80 shadow-[0_8px_22px_-6px_rgba(0,42,24,0.48)] px-2.5 py-2 sm:px-3 sm:py-2.5 text-center"
          >
            <div className="text-[10.5px] sm:text-xs font-bold text-[#1E2022] leading-tight text-balance line-clamp-2">
              {activeProduct.name}
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onSelectProduct(activeProduct);
              }}
              aria-label={`Open details for ${activeProduct.name}`}
              className="mt-1.5 min-h-[28px] sm:min-h-[32px] px-3 rounded-full bg-[#A32035] hover:opacity-95 text-white text-[10px] sm:text-[11px] font-semibold inline-flex items-center justify-center gap-1 shadow-xs transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B335]"
            >
              <span>Open Details</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Previous / Next Navigation Controls & Burgundy Active Dot Track */}
      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Rotate dial anticlockwise to previous plan"
          className="pq-card-interactive min-h-[44px] min-w-[44px] rounded-xl pq-glass-panel flex items-center justify-center text-[#1E2022] hover:border-[#007A48] hover:text-[#007A48] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-1.5" aria-hidden="true">
          {products.map((p, idx) => {
            const isDotActive = idx === safeSelectedIndex;
            return (
              <button
                key={p.id}
                type="button"
                tabIndex={-1}
                onClick={() => rotateToIndex(idx)}
                aria-label={p.name}
                className={`h-2 rounded-full transition-all duration-300 ${
                  isDotActive
                    ? 'w-6 bg-[#A32035]'
                    : 'w-2 bg-[#007A48]/30 hover:bg-[#007A48]/60'
                }`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Rotate dial clockwise to next plan"
          className="pq-card-interactive min-h-[44px] min-w-[44px] rounded-xl pq-glass-panel flex items-center justify-center text-[#1E2022] hover:border-[#007A48] hover:text-[#007A48] transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
