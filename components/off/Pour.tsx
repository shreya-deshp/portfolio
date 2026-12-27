'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Confetti } from './Confetti';

/** Hold to pour, let go on the line. */
const SPEED = 34;      // percent of the cup per second
const SLACK = 4.5;     // how close to the line still counts
const MOST = 112;      // past this the cup has overflowed
const drinks = ['a cortado', 'an iced lavender latte', 'a matcha latte', 'a pour-over', 'a honey cinnamon latte', 'a chai latte', 'an affogato'];

type Phase = 'ready' | 'pour' | 'under' | 'over' | 'perfect';
const verdict = { under: 'Not quite full!', over: 'Too much!', perfect: 'Perfect pour!!' };
const Y = (percent: number) => 190 - percent * 1.3;

export function Pour({ active }: { active: boolean }) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [level, setLevel] = useState(0);
  const [line, setLine] = useState(70);
  const [drink, setDrink] = useState(0);
  const amount = useRef(0);
  const frame = useRef(0);
  const pouring = useRef(false);
  const keys = useRef(false);
  const button = useRef<HTMLButtonElement>(null);

  const stop = useCallback(() => {
    if (!pouring.current) return;
    pouring.current = false;
    cancelAnimationFrame(frame.current);
    const got = amount.current;
    const result = Math.abs(got - line) <= SLACK ? 'perfect' : got < line ? 'under' : 'over';
    if (result === 'perfect') setDrink(Math.floor(Math.random() * drinks.length));
    setPhase(result);
  }, [line]);

  const start = () => {
    if (phase !== 'ready' || pouring.current) return;
    pouring.current = true;
    setPhase('pour');
    let before = performance.now();
    const fill = (now: number) => {
      amount.current = Math.min(MOST, amount.current + (Math.min(now - before, 50) / 1000) * SPEED);
      before = now;
      setLevel(amount.current);
      if (amount.current >= MOST) return stopRef.current();
      frame.current = requestAnimationFrame(fill);
    };
    frame.current = requestAnimationFrame(fill);
  };
  const stopRef = useRef(stop);
  stopRef.current = stop;

  const again = () => {
    pouring.current = false;
    cancelAnimationFrame(frame.current);
    amount.current = 0;
    setLevel(0);
    setLine(55 + Math.round(Math.random() * 30));
    setPhase('ready');
  };

  useEffect(() => { if (!active) again(); }, [active]);
  useEffect(() => {
    const blur = () => stopRef.current();
    window.addEventListener('blur', blur);
    return () => { window.removeEventListener('blur', blur); cancelAnimationFrame(frame.current); };
  }, []);

  // Keyboard players keep their place as the button changes.
  useEffect(() => { if (keys.current && phase !== 'pour') button.current?.focus({ preventScroll: true }); }, [phase]);

  const done = phase === 'under' || phase === 'over' || phase === 'perfect';
  return (
    <div className={`game pour ${phase}`}>
      {phase === 'perfect' && <Confetti />}
      <p className="score" role="status">{done ? verdict[phase] : 'Fill the cup to the dashed line.'}</p>
      <svg className="mug" viewBox="0 0 200 220" aria-hidden="true" fill="none" stroke="#262625" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <clipPath id="mug-inside"><path d="M40 60h110v96a34 34 0 0 1-34 34H74a34 34 0 0 1-34-34Z" /></clipPath>
        <g clipPath="url(#mug-inside)" stroke="none">
          <rect x="36" y={Y(level)} width="118" height="150" fill="#8a5a3b" />
          {level > 0 && <rect x="36" y={Y(level)} width="118" height="6" fill="#c89a6e" />}
          {phase === 'perfect' && <path className="latte" d={`M95 ${Y(level) + 36}c-26-16-22-32-10-32 6 0 9 5 10 9 1-4 4-9 10-9 12 0 16 16-10 32Z`} fill="#f4dfc4" />}
        </g>
        {phase === 'pour' && <rect x="90" y="0" width="10" height={Y(Math.min(level, 100))} fill="#8a5a3b" stroke="none" />}
        {level > 100 && <path className="spill" d="M42 60c-8 6-10 30-12 52M148 60c6 8 4 22 7 36" stroke="#8a5a3b" strokeWidth="9" />}
        <path d="M40 60h110v96a34 34 0 0 1-34 34H74a34 34 0 0 1-34-34Z" />
        <path d="M150 80h12a22 22 0 0 1 0 44h-12" />
        <path d={`M28 ${Y(line)}h134`} stroke="#f33a39" strokeWidth="3" strokeDasharray="8 7" />
        <path d={`M14 ${Y(line) - 7}l11 7-11 7Z`} fill="#f33a39" stroke="none" />
        <path d="M22 208h146" />
        {phase === 'perfect' && <g className="steam"><path d="M70 46c-8-8 8-13 0-24" /><path d="M95 44c-8-8 8-13 0-24" /><path d="M120 46c-8-8 8-13 0-24" /></g>}
      </svg>
      {phase === 'perfect' && <p className="next">Next to try: {drinks[drink]}.</p>}
      {done ? (
        <button key="again" ref={button} type="button" className="play" onClick={again}>{phase === 'perfect' ? 'Pour another' : 'Retry'}</button>
      ) : (
        <button key="hold" ref={button} type="button" className="play hold"
          onPointerDown={(e) => { if (e.button !== 0) return; keys.current = false; e.currentTarget.setPointerCapture(e.pointerId); start(); }}
          onPointerUp={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { keys.current = true; start(); } } }}
          onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } }}>
          {phase === 'pour' ? 'Pouring…' : 'Hold to pour'}
        </button>
      )}
    </div>
  );
}
