'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Confetti } from './Confetti';
import { Cup, drinks } from './Cup';

/** Hold to pour, let go on the line. */
const SPEED = 45;      // percent of the cup per second
const SLACK = 4;       // how close to the line still counts
const MOST = 112;      // past this the cup has overflowed

type Phase = 'ready' | 'pour' | 'under' | 'over' | 'perfect';
const verdict = { under: 'Not quite full!', over: 'Too much!', perfect: 'Perfect pour!!' };

export function Pour({ active }: { active: boolean }) {
  const [phase, setPhase] = useState<Phase>('ready');
  const [level, setLevel] = useState(0);
  const [line, setLine] = useState(70);
  const [order, setOrder] = useState(0);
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

  const drink = drinks[order];
  const again = () => {
    pouring.current = false;
    cancelAnimationFrame(frame.current);
    amount.current = 0;
    setLevel(0);
    setLine(55 + Math.round(Math.random() * 30));
    setPhase('ready');
  };

  // A win moves on to the next drink; a miss lets you try the same one again.
  const next = () => { setOrder((o) => (o + 1) % drinks.length); again(); };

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
      <p className="score" role="status">{done ? verdict[phase] : `Order up: ${drink.name}. Fill to the line.`}</p>
      <Cup drink={drink} level={level} line={line} pouring={phase === 'pour'} perfect={phase === 'perfect'} />
      <div className="pour-row">
      {done ? (
        <button key="again" ref={button} type="button" className="play" onClick={phase === 'perfect' ? next : again}>{phase === 'perfect' ? 'Next drink' : 'Retry'}</button>
      ) : (
        <button key="hold" ref={button} type="button" className="play hold"
          onPointerDown={(e) => { if (e.button !== 0) return; keys.current = false; e.currentTarget.setPointerCapture(e.pointerId); start(); }}
          onPointerUp={stop} onPointerCancel={stop} onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { keys.current = true; start(); } } }}
          onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } }}>
          {phase === 'pour' ? 'Pouring…' : 'Hold to pour'}
        </button>
      )}
      {phase !== 'pour' && phase !== 'perfect' && <button type="button" className="chip" onClick={next}>Skip drink</button>}
      </div>
    </div>
  );
}
