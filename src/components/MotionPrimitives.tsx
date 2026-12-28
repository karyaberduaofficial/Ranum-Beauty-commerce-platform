import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown, Monitor, Moon, Sun, X } from 'lucide-react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'fade-up' | 'fade' | 'zoom' | 'mask' | 'slide-left' | 'slide-right';
}

/**
 * Lazy scroll-triggered reveal animation (IntersectionObserver) respecting prefers-reduced-motion.
 */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delayMs = 0,
  variant = 'fade-up',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -16px 0px', threshold: 0.04 }
    );
    observer.observe(el);
    // Safety fallback so scrolled/dynamic elements never get stuck invisible
    const safety = window.setTimeout(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 120) setVisible(true);
    }, 900);
    return () => {
      observer.disconnect();
      window.clearTimeout(safety);
    };
  }, []);

  const cls =
    variant === 'zoom'
      ? 'ranum-reveal-zoom'
      : variant === 'mask'
        ? 'ranum-reveal-mask'
        : variant === 'fade'
          ? 'ranum-reveal-fade'
          : variant === 'slide-left'
            ? 'ranum-reveal-left'
            : variant === 'slide-right'
              ? 'ranum-reveal-right'
              : 'ranum-reveal-up';

  return (
    <div
      ref={ref}
      data-visible={visible ? 'true' : 'false'}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`min-w-0 ${cls} ${className}`}
    >
      {children}
    </div>
  );
};

interface ParallaxFrameProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

/**
 * Gentle desktop-only soft parallax scrolling wrapper guarded by prefers-reduced-motion & viewport width.
 */
export const SoftParallax: React.FC<ParallaxFrameProps> = ({
  children,
  className = '',
  strength = 12,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches || window.innerWidth < 1024) return;

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || 900;
        if (rect.bottom < 0 || rect.top > vh) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        const shift = Math.max(-strength, Math.min(strength, progress * strength * -1));
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [strength]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
};

/**
 * Scroll Progress Indicator Bar (Modern Web Guidance: native CSS scroll-timeline with JS fallback).
 */
export const ScrollProgressBar: React.FC = () => {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.CSS?.supports?.('animation-timeline', 'scroll()')) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${pct.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return <div id="ranum-scroll-progress" ref={barRef} aria-hidden="true" className="no-print" />;
};

/**
 * Staggered Word-by-Word Mask Reveal Heading (Section 3.2 Text Animation).
 */
export const AnimatedHeading: React.FC<{
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3';
  baseDelayMs?: number;
}> = ({ text, className = '', as = 'h1', baseDelayMs = 0 }) => {
  const words = text.split(/\s+/);
  const Tag = as;
  return (
    <Tag className={className}>
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} className="inline-block overflow-hidden align-bottom">
          <span
            className="ranum-word-rise"
            style={{ animationDelay: `${baseDelayMs + idx * 55}ms` }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
};

/**
 * Smooth Vertical Rotating Headline Accent (Section 3.2 Text Animation).
 */
export const RotatingAccent: React.FC<{ words: string[]; intervalMs?: number; className?: string }> = ({
  words,
  intervalMs = 3200,
  className = '',
}) => {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (words.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % words.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [words.length, intervalMs]);

  return (
    <span key={words[idx]} className={`ranum-word-swap ${className}`}>
      {words[idx]}
    </span>
  );
};

/**
 * Smooth Number Counting Animation for KPIs, Stats, & Loyalty Points (Section 3.2 & 3.8).
 */
export const CountUpNumber: React.FC<{
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  durationMs?: number;
  className?: string;
}> = ({ value, prefix = '', suffix = '', decimals = 0, durationMs = 680, className = '' }) => {
  const [display, setDisplay] = useState<number>(value);
  const startedRef = useRef(false);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }

    const animate = () => {
      const startTime = performance.now();
      const fromVal = startedRef.current ? display : 0;
      startedRef.current = true;
      let rafId = 0;

      const tick = (now: number) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(fromVal + (value - fromVal) * eased);
        if (t < 1) rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
      return () => window.cancelAnimationFrame(rafId);
    };

    if (typeof IntersectionObserver === 'undefined') {
      return animate();
    }

    let cleanupAnim: (() => void) | undefined;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          cleanupAnim = animate();
          obs.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cleanupAnim?.();
    };
  }, [value, durationMs]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals).replace('.', ',')
      : new Intl.NumberFormat('id-ID').format(Math.round(display));

  return (
    <span ref={spanRef} className={`tnum ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/**
 * Native Smooth Expand/Collapse Accordion using HTML <details> + ::details-content (Section 3.1).
 */
export const SmoothAccordion: React.FC<{
  items: { id: string; title: string; badge?: string; content: React.ReactNode; defaultOpen?: boolean }[];
  className?: string;
}> = ({ items, className = '' }) => (
  <div className={`ranum-accordion space-y-2.5 ${className}`}>
    {items.map((item) => (
      <details key={item.id} open={item.defaultOpen}>
        <summary className="text-xs sm:text-sm">
          <span className="flex items-center gap-2">
            <span>{item.title}</span>
            {item.badge && (
              <span className="rounded-full bg-[#FCF3F5] px-2.5 py-0.5 text-[10px] font-bold text-[#B86B78]">
                {item.badge}
              </span>
            )}
          </span>
          <ChevronDown className="ranum-chevron h-4 w-4 shrink-0 text-[#B86B78]" />
        </summary>
        <div className="border-t border-[#F3E9E1] px-4 py-3.5 text-xs leading-relaxed text-[#7A655E]">
          {item.content}
        </div>
      </details>
    ))}
  </div>
);

/**
 * Subtle decorative animated botanical divider tailored to RANUM soft-luxury identity.
 */
export const BotanicalDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center gap-3 py-1 sm:gap-4" aria-hidden={!label}>
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#DFC8B2] to-[#DFC8B2]" />
    <span className="inline-flex max-w-[78%] flex-wrap items-center justify-center gap-1.5 text-center text-[10px] font-semibold uppercase tracking-[0.13em] text-[#9E727F] sm:max-w-none sm:gap-2 sm:text-[10.5px] sm:tracking-[0.2em]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="ranum-petal-glow shrink-0 text-[#B86B78]">
        <path
          d="M12 3C9.2 6.8 9.2 11.4 12 15C14.8 11.4 14.8 6.8 12 3Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M6.2 8.2C7.4 12.2 9.4 14.3 12 15.2C14.6 14.3 16.6 12.2 17.8 8.2"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path d="M5 18.5C8.5 20.5 15.5 20.5 19 18.5" stroke="#DFC8B2" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      {label}
    </span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#DFC8B2] to-[#DFC8B2]" />
  </div>
);

/**
 * Shimmer Loading Skeleton Block (Section 3.9).
 */
export const SkeletonCard: React.FC<{ className?: string }> = ({ className = 'h-32 w-full' }) => (
  <div aria-hidden="true" className={`ranum-skeleton ${className}`} />
);

/**
 * Selective decorative character-by-character entrance for short luxury eyebrows & accents (Section 4.B).
 */
export const CharacterReveal: React.FC<{ text: string; className?: string }> = ({ text, className = '' }) => {
  let charIndex = 0;
  const words = text.split(' ');
  return (
    <span className={className} aria-label={text}>
      {words.map((word, wIdx) => (
        <React.Fragment key={`${word}-${wIdx}`}>
          <span className="inline-block whitespace-nowrap" aria-hidden="true">
            {Array.from(word).map((ch, cIdx) => {
              const delay = Math.min(charIndex++ * 22, 480);
              return (
                <span key={`${ch}-${cIdx}`} className="ranum-char-rise" style={{ animationDelay: `${delay}ms` }}>
                  {ch}
                </span>
              );
            })}
          </span>
          {wIdx < words.length - 1 ? ' ' : ''}
        </React.Fragment>
      ))}
    </span>
  );
};

/**
 * Smooth rose-champagne gradient moving headline accent (Section 4.B).
 */
export const GradientShimmerText: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <span className={`ranum-gradient-text ${className}`}>{children}</span>;

/**
 * Scroll-triggered Clip-Path Image Curtain Reveal (Section 4.C).
 */
export const ImageClipReveal: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} data-visible={visible ? 'true' : 'false'} className={`ranum-img-clip ${className}`}>
      {children}
    </div>
  );
};

/**
 * Subtle 3D Pointer Tilt Container for Featured Editorial Cards & Membership Pass (Section 4.D).
 */
export const TiltFrame: React.FC<{ children: React.ReactNode; className?: string; maxDeg?: number }> = ({
  children,
  className = '',
  maxDeg = 3.2,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-py * maxDeg * 2).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * maxDeg * 2).toFixed(2)}deg`);
  };

  const handleLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`ranum-tilt-card ${className}`}
    >
      {children}
    </div>
  );
};

/**
 * Subtle Organic Wave / Contour Decorative Divider (Section 3 — replaces gimmicky spinning badge).
 */
export const LuxuryWaveDivider: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = '',
}) => (
  <div aria-hidden="true" className={`pointer-events-none w-full overflow-hidden leading-none ${className}`}>
    <svg
      viewBox="0 0 1440 72"
      fill="none"
      preserveAspectRatio="none"
      className={`h-8 w-full sm:h-12 ${flip ? 'rotate-180' : ''}`}
    >
      <path
        d="M0 36C240 72 480 0 720 32C960 64 1200 12 1440 40V72H0V36Z"
        className="fill-[#F8DCE3]/55 dark:fill-[#331E26]/65"
        style={{ fill: 'var(--ranum-blush)', opacity: 0.35 }}
      />
      <path
        d="M0 44C280 12 560 68 880 34C1120 10 1300 48 1440 28"
        stroke="var(--ranum-champagne)"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />
    </svg>
  </div>
);

/**
 * Proportional Subtle Botanical / Silk Contour Ornament Overlay (Section 3).
 */
export const LuxuryBackdropOrnament: React.FC<{
  variant?: 'hero' | 'editorial' | 'left' | 'right' | 'both';
  className?: string;
}> = ({ variant = 'hero', className = '' }) => {
  const showRight = variant === 'hero' || variant === 'right' || variant === 'both';
  const showLeft = variant === 'left' || variant === 'both';
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 800 500"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-55"
      >
        {showRight && (
          <>
            <path
              d="M-40 420 C140 310, 320 490, 560 350 C690 275, 760 170, 840 120"
              stroke="var(--ranum-primary)"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
            <path
              d="M-20 460 C190 365, 370 510, 610 385 C725 325, 780 245, 840 205"
              stroke="var(--ranum-champagne)"
              strokeOpacity="0.48"
              strokeWidth="1.2"
            />
            <circle cx="715" cy="92" r="140" fill="var(--ranum-blush)" fillOpacity="0.22" />
          </>
        )}
        {(showLeft || variant === 'editorial') && (
          <>
            <path
              d="M-30 90 C180 180, 380 20, 620 120 C720 160, 780 130, 830 95"
              stroke="var(--ranum-champagne)"
              strokeOpacity="0.45"
              strokeWidth="1.3"
            />
            <path
              d="M-30 430 C220 350, 460 470, 830 370"
              stroke="var(--ranum-primary)"
              strokeOpacity="0.18"
              strokeWidth="1.4"
            />
            {showLeft && <circle cx="85" cy="405" r="130" fill="var(--ranum-blush)" fillOpacity="0.18" />}
          </>
        )}
      </svg>
    </div>
  );
};

export type ThemeChoice = 'system' | 'light' | 'dark';

function readStoredTheme(): ThemeChoice {
  try {
    const v = localStorage.getItem('color-scheme');
    if (v === 'light' || v === 'dark') return v;
  } catch {
    // ignore storage restriction
  }
  return 'system';
}

function resolveIsDark(choice: ThemeChoice): boolean {
  if (choice === 'dark') return true;
  if (choice === 'light') return false;
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeChoice(choice: ThemeChoice): boolean {
  const meta = document.querySelector('meta[name="color-scheme"]');
  try {
    if (choice === 'system') localStorage.removeItem('color-scheme');
    else localStorage.setItem('color-scheme', choice);
  } catch {
    // ignore
  }
  if (meta) meta.setAttribute('content', choice === 'system' ? 'light dark' : choice);
  const dark = resolveIsDark(choice);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  window.dispatchEvent(new CustomEvent('ranum-theme-change', { detail: { choice, dark } }));
  return dark;
}

export function useRanumTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readStoredTheme());
  const [isDark, setIsDark] = useState<boolean>(() => resolveIsDark(readStoredTheme()));

  useEffect(() => {
    const sync = () => {
      const next = readStoredTheme();
      setChoice(next);
      setIsDark(resolveIsDark(next));
      document.documentElement.dataset.theme = resolveIsDark(next) ? 'dark' : 'light';
    };

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onMqlChange = () => {
      if (readStoredTheme() === 'system') sync();
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'color-scheme' || e.key === null) sync();
    };
    const onCustom = () => sync();

    mql.addEventListener('change', onMqlChange);
    window.addEventListener('storage', onStorage);
    window.addEventListener('ranum-theme-change', onCustom);
    return () => {
      mql.removeEventListener('change', onMqlChange);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('ranum-theme-change', onCustom);
    };
  }, []);

  const setTheme = (next: ThemeChoice) => {
    const dark = applyThemeChoice(next);
    setChoice(next);
    setIsDark(dark);
  };

  // Modern Web Guidance 2-state toggle: flip rendered scheme; clear storage if matching OS preference
  const toggleLightDark = () => {
    const osDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const targetDark = !isDark;
    const nextChoice: ThemeChoice = targetDark === osDark ? 'system' : targetDark ? 'dark' : 'light';
    setTheme(nextChoice);
  };

  return { choice, isDark, setTheme, toggleLightDark };
}

/**
 * Compact 2-state Theme Switcher Button for Header & Dashboard Topbars (Section 7).
 */
export const ThemeToggleButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isDark, toggleLightDark } = useRanumTheme();
  return (
    <button
      type="button"
      onClick={toggleLightDark}
      aria-label={isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
      title={isDark ? 'Beralih ke Light Mode' : 'Beralih ke Dark Mode'}
      className={`ranum-btn inline-flex items-center justify-center gap-1.5 rounded-full border border-[#EADCD1] bg-[#FFFDFB] text-xs font-semibold text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78] ${
        compact ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-8 w-8 sm:h-9 sm:w-auto sm:px-3'
      }`}
    >
      {isDark ? <Sun className="h-4 w-4 text-[#E6C7AC]" /> : <Moon className="h-4 w-4 text-[#B86B78]" />}
      {!compact && <span className="hidden xl:inline">{isDark ? 'Light' : 'Dark'}</span>}
    </button>
  );
};

/**
 * Full 3-State Theme Selector (Sistem / Terang / Gelap) for Account Settings (Section 7).
 */
export const ThemeSegmentedControl: React.FC = () => {
  const { choice, isDark, setTheme } = useRanumTheme();
  const options: { id: ThemeChoice; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'system', label: `Sistem (${isDark ? 'Gelap' : 'Terang'})`, icon: Monitor },
    { id: 'light', label: 'Light Mode', icon: Sun },
    { id: 'dark', label: 'Dark Mode', icon: Moon },
  ];
  return (
    <div role="radiogroup" aria-label="Pilih mode tampilan" className="grid gap-2 sm:grid-cols-3">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = choice === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setTheme(opt.id)}
            className={`ranum-btn flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
              active
                ? 'border-[#B86B78] bg-[#FCF3F5] text-[#B86B78]'
                : 'border-[#EADCD1] bg-[#FFFDFB] text-[#7A655E] hover:border-[#B86B78]'
            }`}
          >
            <Icon className="h-4 w-4" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

/**
 * Animated Sliding Pill Tab Bar (Section 4.F).
 */
export function SlidingTabs<T extends string>({
  items,
  value,
  onChange,
  className = '',
}: {
  items: { id: T; label: string; count?: number }[];
  value: T;
  onChange: (val: T) => void;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number }>({ left: 0, width: 0 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const activeEl = btnRefs.current[value];
    if (!container || !activeEl) return;
    const cRect = container.getBoundingClientRect();
    const bRect = activeEl.getBoundingClientRect();
    setIndicator({ left: bRect.left - cRect.left + container.scrollLeft, width: bRect.width });
  }, [value, items.length]);

  return (
    <div
      ref={containerRef}
      role="tablist"
      className={`relative inline-flex max-w-full flex-wrap items-center gap-1 rounded-full border border-[#EADCD1] bg-[#FFFDFB] p-1 ${className}`}
    >
      {indicator.width > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1 top-1 rounded-full bg-[#B86B78] transition-all duration-300 ease-out"
          style={{ left: indicator.left, width: indicator.width }}
        />
      )}
      {items.map((it) => {
        const active = it.id === value;
        return (
          <button
            key={it.id}
            ref={(el) => {
              btnRefs.current[it.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.id)}
            className={`relative z-[1] inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              active ? 'text-white' : 'text-[#7A655E] hover:text-[#3A2623]'
            }`}
          >
            <span>{it.label}</span>
            {typeof it.count === 'number' && (
              <span className={`tnum text-[10px] ${active ? 'text-[#F5DCE0]' : 'text-[#9E727F]'}`}>
                ({it.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Top-Layer Animated Slide-Over Drawer with smooth Opening & Closing Transitions (Section 4.A).
 */
export const SlideDrawer: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, children }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  const animatedClose = () => {
    const el = ref.current;
    if (!el || !el.open) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.close();
      return;
    }
    el.setAttribute('data-closing', 'true');
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      el.removeAttribute('data-closing');
      if (el.open) el.close();
    }, 270);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.removeAttribute('data-closing');
      el.showModal();
    } else if (!open && el.open) {
      animatedClose();
    }
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        animatedClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) animatedClose();
      }}
      className="ranum-drawer"
    >
      <div className="flex min-h-full flex-col">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#F3E9E1] bg-[#FFFDFB]/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#3A2623]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#7A655E]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={animatedClose}
            aria-label="Tutup panel"
            className="ranum-btn inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EADCD1] bg-[#FBF7F2] text-[#3A2623] hover:border-[#B86B78] hover:text-[#B86B78]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 p-6">{children}</div>
      </div>
    </dialog>
  );
};
