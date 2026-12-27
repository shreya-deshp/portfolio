'use client';
import { useEffect, useRef } from 'react';

/** Dot plus trailing ring. Only for mouse users; native cursor stays in fields, dialogs and forced colors. */
export function Cursor({ enabled, path }: { enabled: boolean; path: string }) {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  // A new page puts something else under a resting pointer.
  useEffect(() => { document.documentElement.dataset.cursorState = ''; }, [path]);

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches && !window.matchMedia('(forced-colors: active)').matches;
    if (!enabled || !fine) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const root = document.documentElement;
    let x = -100, y = -100, rx = -100, ry = -100, frame = 0;
    const tick = () => {
      frame = 0;
      const k = still ? 1 : 0.22;
      rx += (x - rx) * k; ry += (y - ry) * k;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      if (Math.abs(x - rx) + Math.abs(y - ry) > 0.3) frame = requestAnimationFrame(tick);
    };
    const look = (t: Element | null) => {
      const tagged = t?.closest<HTMLElement>('[data-cursor]');
      const text = t?.closest('input, textarea, select, dialog, canvas, [contenteditable="true"]');
      const locked = t?.closest('[data-lock]');
      // The state lives in data-cursor-state: data-cursor is reserved for elements that carry a label.
      root.dataset.cursorState = text ? 'off' : locked ? 'lock' : tagged ? 'label' : t?.closest('a, button, summary') ? 'link' : '';
      if (!label.current) return;
      label.current.textContent = tagged?.dataset.cursor ?? '';
      if (tagged) ring.current?.style.setProperty('--w', `${Math.max(118, label.current.offsetWidth + 28)}px`);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      if (x < 0) { rx = e.clientX; ry = e.clientY; }
      x = e.clientX; y = e.clientY;
      root.classList.add('has-cursor');
      if (dot.current) dot.current.style.transform = `translate3d(${x}px,${y}px,0)`;
      look(e.target as Element);
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => root.classList.remove('has-cursor');
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(frame);
      leave(); delete root.dataset.cursorState;
    };
  }, [enabled]);

  return (
    <div aria-hidden="true" className="cursor">
      <div ref={ring} className="cursor-ring">
        <span ref={label} />
        <svg className="cursor-lock" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="10.5" width="16" height="11" rx="2" />
          <path d="M7.5 10.5V7a4.5 4.5 0 0 1 9 0v3.5" />
          <path d="M12 15v2.5" />
        </svg>
      </div>
      <div ref={dot} className="cursor-dot" />
    </div>
  );
}
