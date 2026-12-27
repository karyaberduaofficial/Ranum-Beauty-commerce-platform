import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'fade-up' | 'fade' | 'zoom' | 'mask';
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
    if (typeof IntersectionObserver === 'undefined') {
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
      { rootMargin: '0px 0px -24px 0px', threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const cls =
    variant === 'zoom'
      ? 'ranum-reveal-zoom'
      : variant === 'mask'
        ? 'ranum-reveal-mask'
        : variant === 'fade'
          ? 'ranum-reveal-fade'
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
