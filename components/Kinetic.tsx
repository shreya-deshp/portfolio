'use client';
import { useEffect, useRef } from 'react';

/** Letters get heavier as the pointer comes near. Monospace, so nothing shifts. */
export function Kinetic({ text, base = 500, peak = 850, radius = 160 }: { text: string; base?: number; peak?: number; radius?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        ref.current?.querySelectorAll<HTMLElement>('[data-l]').forEach((l) => {
          const r = l.getBoundingClientRect();
          const d = Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2);
          l.style.fontWeight = String(Math.round(base + (peak - base) * Math.max(0, 1 - d / radius)));
        });
      });
    };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(frame); };
  }, [base, peak, radius]);
  return (
    <span ref={ref} className="kinetic">
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {[...text].map((c, i) => <span key={i} data-l style={{ fontWeight: base }}>{c === ' ' ? '\u00a0' : c}</span>)}
      </span>
    </span>
  );
}
