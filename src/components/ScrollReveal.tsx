import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal({ children, className = '', delayMs = 0 }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(18px)',
        transition: `opacity 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
      }}
    >
      {children}
    </div>
  );
}

interface ScrollFadeTextProps {
  text: string;
  className?: string;
}

export function ScrollFadeText({ text, className = '' }: ScrollFadeTextProps) {
  const containerRef = useRef<HTMLParagraphElement | null>(null);
  const [progress, setProgress] = useState(1);
  const words = text.split(' ');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }

    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      // Fade cleanly from soft grey to solid dark ink as text travels through viewport
      const start = vh * 0.92;
      const end = vh * 0.32;
      const next = (start - rect.top) / (start - end);
      setProgress(Math.max(0.08, Math.min(1, next)));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => {
        const startAt = (index / words.length) * 0.85;
        const endAt = Math.min(1, startAt + 0.24);
        const wordOpacity =
          progress >= endAt
            ? 1
            : progress <= startAt
            ? 0.22
            : 0.22 + ((progress - startAt) / (endAt - startAt)) * 0.78;

        return (
          <span
            key={`${word}-${index}`}
            style={{
              opacity: wordOpacity,
              transition: 'opacity 0.14s linear',
            }}
            className="inline-block mr-[0.26em] text-[#0B172E]"
          >
            {word}
          </span>
        );
      })}
    </p>
  );
}
