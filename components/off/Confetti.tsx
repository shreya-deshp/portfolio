'use client';
import { useState, type CSSProperties } from 'react';

const colors = ['#f33a39', '#acb31e', '#434cd2', '#262625'];

/** A short shower for a win. Hidden when the visitor asks for less motion. */
export function Confetti() {
  const [bits] = useState(() => Array.from({ length: 48 }, (_, i) => ({
    left: `${Math.random() * 100}%`,
    background: colors[i % colors.length],
    animationDelay: `${Math.random() * 0.5}s`,
    animationDuration: `${1.4 + Math.random() * 1.2}s`,
    '--drift': `${(Math.random() - 0.5) * 120}px`,
  }) as CSSProperties));
  return <span className="confetti" aria-hidden="true">{bits.map((style, i) => <i key={i} style={style} />)}</span>;
}
