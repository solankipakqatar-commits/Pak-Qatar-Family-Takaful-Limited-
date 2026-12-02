import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Calculator, HelpCircle, Home, PhoneCall } from 'lucide-react';
import { LanguageCode } from '../types/pqfs';
import { PQ_EASE } from './MotionPrimitives';

export type FloatingNavSection = 'home' | 'calculator' | 'faqs' | 'contact';

interface FloatingSectionNavProps {
  activeSection: FloatingNavSection | null;
  language: LanguageCode;
  onSelectSection: (section: FloatingNavSection) => void;
}

const NAV_ITEMS: {
  id: FloatingNavSection;
  label: string;
  urLabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  { id: 'home', label: 'Home', urLabel: 'ہوم', icon: Home },
  { id: 'calculator', label: 'Calculator', urLabel: 'کیلکولیٹر', icon: Calculator },
  { id: 'faqs', label: 'FAQs', urLabel: 'سوالات', icon: HelpCircle },
  { id: 'contact', label: 'Contacts', urLabel: 'رابطہ', icon: PhoneCall },
];

export const FloatingSectionNav: React.FC<FloatingSectionNavProps> = ({
  activeSection,
  language,
  onSelectSection,
}) => {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [scrollSpySection, setScrollSpySection] = useState<FloatingNavSection | null>(null);

  // Sync automatically if multiple [data-pq-scroll-section] anchors exist in the active scroll viewport
  useEffect(() => {
    setScrollSpySection(null);
    if (typeof window === 'undefined') return;

    const sectionEls = Array.from(
      document.querySelectorAll<HTMLElement>('[data-pq-scroll-section]')
    );
    if (sectionEls.length <= 1) return;

    const detectCurrentSection = () => {
      const anchorY = window.innerHeight * 0.36;
      let current: FloatingNavSection | null = null;
      for (const el of sectionEls) {
        const rect = el.getBoundingClientRect();
        const attr = el.dataset.pqScrollSection as FloatingNavSection | undefined;
        if (!attr) continue;
        if (rect.top <= anchorY && rect.bottom >= 80) {
          current = attr;
        }
      }
      if (current) {
        setScrollSpySection(current);
      }
    };

    detectCurrentSection();
    window.addEventListener('scroll', detectCurrentSection, { passive: true });
    return () => window.removeEventListener('scroll', detectCurrentSection);
  }, [activeSection]);

  const effectiveActive = scrollSpySection ?? activeSection;

  return (
    <motion.nav
      aria-label="Floating Section Navigation"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: prefersReducedMotion ? 0.14 : 0.32, ease: PQ_EASE }}
      className="fixed bottom-2.5 sm:bottom-4 inset-x-0 lg:left-64 z-40 px-3 pointer-events-none flex justify-center pb-safe"
    >
      <div
        className="pointer-events-auto relative w-full max-w-[392px] sm:max-w-[432px] rounded-[24px] p-1.5 border border-white/90 backdrop-blur-xl"
        style={{
          background:
            'linear-gradient(135deg, rgba(255, 255, 255, 0.90) 0%, rgba(234, 243, 238, 0.86) 48%, rgba(253, 242, 244, 0.88) 100%)',
          boxShadow:
            '0 18px 40px -12px rgba(0, 74, 43, 0.25), 0 8px 20px -6px rgba(163, 32, 53, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.96)',
        }}
      >
        {/* Subtle Pak-Qatar Burgundy & Green Glass Rim Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-0 h-[2px] rounded-full bg-gradient-to-r from-[#007A48]/55 via-[#A32035]/65 to-[#007A48]/55"
        />

        <div className="grid grid-cols-4 items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = effectiveActive === item.id;

            return (
              <button
                key={item.id}
                type="button"
                data-no-press="true"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectSection(item.id)}
                className="group relative min-h-[52px] px-1 pt-1.5 pb-1 rounded-[18px] flex flex-col items-center justify-end gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A32035]"
              >
                {isActive && (
                  <motion.span
                    layoutId="pq-floating-nav-slot"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.14 }
                        : { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
                    }
                    className="absolute inset-0 rounded-[18px] border border-[#A32035]/20 pointer-events-none"
                    style={{
                      background:
                        'linear-gradient(145deg, rgba(163, 32, 53, 0.11) 0%, rgba(0, 122, 72, 0.12) 100%)',
                    }}
                    aria-hidden="true"
                  />
                )}

                <motion.div
                  animate={
                    isActive
                      ? prefersReducedMotion
                        ? { y: -4, scale: 1.06 }
                        : { y: [-9, -11.5, -9], scale: 1.15 }
                      : { y: 0, scale: 1 }
                  }
                  transition={
                    isActive
                      ? prefersReducedMotion
                        ? { duration: 0.16, ease: PQ_EASE }
                        : {
                            y: {
                              duration: 2.8,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            },
                            scale: {
                              type: 'spring',
                              stiffness: 440,
                              damping: 24,
                            },
                          }
                      : { type: 'spring', stiffness: 380, damping: 28 }
                  }
                  className={`relative z-10 flex items-center justify-center will-change-transform ${
                    isActive
                      ? 'w-9 h-9 rounded-2xl text-white ring-2 ring-white/95'
                      : 'w-7 h-7 rounded-xl text-[#3E4C45]/75 group-hover:text-[#007A48]'
                  }`}
                  style={
                    isActive
                      ? {
                          background:
                            'linear-gradient(135deg, #A32035 0%, #891A2E 42%, #007A48 100%)',
                          boxShadow:
                            '0 10px 22px -4px rgba(163, 32, 53, 0.44), 0 4px 12px -2px rgba(0, 122, 72, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.35)',
                        }
                      : undefined
                  }
                >
                  <Icon
                    className={isActive ? 'w-[18px] h-[18px]' : 'w-[19px] h-[19px]'}
                    strokeWidth={isActive ? 2.25 : 1.9}
                  />
                </motion.div>

                <span
                  className={`relative z-10 text-[10.5px] sm:text-[11px] leading-none whitespace-nowrap transition-colors duration-200 ${
                    isActive
                      ? 'font-bold text-[#A32035]'
                      : 'font-medium text-[#4B5651]/80 group-hover:text-[#007A48]'
                  }`}
                >
                  {language === 'ur' ? item.urLabel : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </motion.nav>
  );
};
