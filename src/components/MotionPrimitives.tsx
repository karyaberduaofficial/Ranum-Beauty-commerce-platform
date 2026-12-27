import React, { useEffect, useRef, useState } from 'react';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: 'fade-up' | 'fade' | 'zoom' | 'mask';
}

/**
 * Lazy scroll-triggered reveal animation (IntersectionObserver) respecting prefers-reduced-motion.
 * Uses compositor-only opacity & transform/clip-path with zero layout shift.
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
      { rootMargin: '0px 0px -30px 0px', threshold: 0.06 }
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
      className={`${cls} ${className}`}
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
 * Gentle soft parallax scrolling wrapper strictly guarded by prefers-reduced-motion.
 */
export const SoftParallax: React.FC<ParallaxFrameProps> = ({
  children,
  className = '',
  strength = 14,
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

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
 * Subtle decorative animated botanical divider tailored to RANUM soft-luxury identity.
 */
export const BotanicalDivider: React.FC<{ label?: string }> = ({ label }) => (
  <div className="flex items-center gap-4 py-1" aria-hidden={!label}>
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D7C0A8] to-[#D7C0A8]" />
    <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#765747]">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" className="ranum-petal-glow text-[#743E49]">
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
        <path d="M5 18.5C8.5 20.5 15.5 20.5 19 18.5" stroke="#B99A83" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
      {label}
    </span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D7C0A8] to-[#D7C0A8]" />
  </div>
);
