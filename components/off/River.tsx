'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Overlay, type Phase } from './Overlay';

/** Rowing seen from above: the river comes toward you, and the boat follows the mouse or a finger. */
const GOAL = 300;
const INK = '#262625', RED = '#f33a39', ORANGE = '#ff9a3d';

type Thing = { x: number; y: number; w: number; h: number; type: 'log' | 'rock' | 'fish' };
type World = { x: number | null; aim: number | null; d: number; gap: number; things: Thing[] };

const fresh = (): World => ({ x: null, aim: null, d: 0, gap: 120, things: [] });
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));

function boat(c: CanvasRenderingContext2D, x: number, y: number, d: number) {
  const sweep = Math.sin(d / 34) * 0.55;
  c.save();
  c.translate(x, y);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = 'rgb(255 255 255 / .8)'; c.lineWidth = 3;   // wake
  c.beginPath(); c.moveTo(-9, 44); c.lineTo(-20, 82); c.moveTo(9, 44); c.lineTo(20, 82); c.stroke();
  for (const side of [-1, 1]) {                                // oars
    c.save(); c.scale(side, 1); c.translate(12, 2); c.rotate(sweep);
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, 0); c.lineTo(36, 0); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.ellipse(40, 0, 9, 4.5, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  const hull = new Path2D('M0 -48C11 -34 15 -16 15 4C15 24 10 38 6 46H-6C-10 38 -15 24 -15 4C-15 -16 -11 -34 0 -48Z');
  c.fillStyle = RED; c.fill(hull); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(hull);
  c.fillStyle = '#fffff8'; c.beginPath(); c.ellipse(0, 3, 8, 21, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(-10, 4); c.lineTo(10, 4); c.stroke();   // shoulders
  c.fillStyle = INK; c.beginPath(); c.arc(0, 4 + sweep * 6, 6.5, 0, Math.PI * 2); c.fill();
  c.restore();
}

function obstacle(c: CanvasRenderingContext2D, { x, y, w, h, type }: Thing, d: number) {
  c.save();
  c.translate(x, y);
  c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round';
  c.beginPath();
  if (type === 'log') {
    c.roundRect(-w / 2, -h / 2, w, h, h / 2);
    c.fillStyle = '#8a5a3b'; c.fill(); c.stroke();
    c.beginPath(); c.ellipse(-w / 2 + 9, 0, 5, h / 2 - 3, 0, 0, Math.PI * 2); c.fillStyle = '#d9b58c'; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-w / 8, -3); c.lineTo(w / 3, -3); c.stroke();
  } else if (type === 'rock') {
    for (const [i, k] of [1, 0.85, 1.05, 0.9, 1, 0.8, 0.95].entries()) {
      const a = (i / 7) * Math.PI * 2;
      c.lineTo((Math.cos(a) * w * k) / 2, (Math.sin(a) * h * k) / 2);
    }
    c.closePath(); c.fillStyle = '#b9b9b0'; c.fill(); c.stroke();
  } else {
    // A fish swimming across, tail flicking.
    c.scale(Math.round(x) % 2 ? 1 : -1, 1);
    c.fillStyle = ORANGE;
    c.save(); c.translate(-w * 0.24, 0); c.rotate(Math.sin(d / 16) * 0.28);
    c.moveTo(0, 0); c.lineTo(-w * 0.28, -h * 0.5); c.quadraticCurveTo(-w * 0.18, 0, -w * 0.28, h * 0.5); c.closePath();
    c.fill(); c.stroke(); c.restore();
    c.beginPath();
    c.moveTo(w / 2, 0); c.quadraticCurveTo(w * 0.1, -h * 0.85, -w * 0.3, 0); c.quadraticCurveTo(w * 0.1, h * 0.85, w / 2, 0);
    c.fill(); c.stroke();
    c.beginPath(); c.arc(w * 0.28, -3, 2.5, 0, Math.PI * 2); c.fillStyle = INK; c.fill();
    c.beginPath(); c.moveTo(w * 0.1, -h * 0.28); c.quadraticCurveTo(w * 0.02, 0, w * 0.1, h * 0.28); c.stroke();
  }
  c.restore();
}

function river(c: CanvasRenderingContext2D, W: number, H: number, left: number, wide: number, far: number) {
  c.fillStyle = '#dfe3bd'; c.fillRect(0, 0, W, H);                    // banks
  c.fillStyle = '#bcc0ea'; c.fillRect(left, 0, wide, H);              // water
  c.fillStyle = INK; c.fillRect(left - 2, 0, 2, H); c.fillRect(left + wide, 0, 2, H);
  // Long, gentle current lines flowing down the river.
  c.save();
  c.beginPath(); c.rect(left, 0, wide, H); c.clip();
  c.strokeStyle = 'rgb(255 255 248 / .75)'; c.lineWidth = 3; c.lineCap = 'round';
  const span = H + 160;
  for (let i = 0; i < 11; i++) {
    const x = left + (((i * 0.382 + 0.08) % 1) * 0.86 + 0.07) * wide;
    const top = ((i * 211 + far * (1 + (i % 3) * 0.12)) % span) - 110, long = 46 + (i % 3) * 22;
    c.beginPath();
    for (let t = 0; t <= long; t += 4) c.lineTo(x + Math.sin((t / long) * Math.PI * 2) * 5, top + t);
    c.stroke();
  }
  c.restore();
  for (const [side, edge] of [[0, left], [1, W - left - wide]]) {     // pine trees on each bank
    if (edge < 34) continue;
    for (let i = 0; i < 6; i++) {
      const at = 17 + ((i * 53 + side * 29) % Math.max(1, edge - 34));
      const x = side ? W - at : at, y = ((i * 131 + side * 70 + far) % (H + 60)) - 30, size = 1 + (i % 3) * 0.18;
      c.save();
      c.translate(x, y); c.scale(size, size);
      c.strokeStyle = INK; c.lineWidth = 2; c.lineJoin = 'round';
      c.fillStyle = '#8a5a3b'; c.fillRect(-3, 12, 6, 8);
      c.fillStyle = i % 2 ? '#7f9a3a' : '#66853a';
      c.beginPath();
      c.moveTo(0, -22); c.lineTo(10, -6); c.lineTo(5, -6); c.lineTo(14, 12); c.lineTo(-14, 12); c.lineTo(-5, -6); c.lineTo(-10, -6);
      c.closePath(); c.fill(); c.stroke();
      c.restore();
    }
  }
}

export function River({ active }: { active: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(fresh());
  const view = useRef({ scale: 1, left: 0, wide: 360 });
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);

  const start = useCallback(() => {
    world.current = fresh();
    setScore(0);
    setPhase('play');
    box.current?.focus({ preventScroll: true });
  }, []);
  const steer = (clientX: number) => {
    const b = canvas.current!.getBoundingClientRect();
    world.current.aim = (clientX - b.left) / view.current.scale;
  };

  // Switching to another activity ends the run.
  useEffect(() => {
    if (active) return;
    world.current = fresh();
    setScore(0);
    setPhase('ready');
  }, [active]);

  // Arrow keys steer too.
  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const w = world.current, { left, wide } = view.current;
      w.aim = clamp((w.aim ?? w.x ?? left + wide / 2) + (e.key === 'ArrowLeft' ? -60 : 60), left, left + wide);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase]);

  useEffect(() => {
    if (!active) return;
    const el = canvas.current!, c = el.getContext('2d')!;
    let frame = 0, before = performance.now();
    const draw = (now: number) => {
      const dt = Math.min(Math.max(now - before, 0) / 1000, 0.034);
      before = now;
      const cw = el.clientWidth, ch = el.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (el.width !== Math.round(cw * dpr) || el.height !== Math.round(ch * dpr)) {
        el.width = Math.round(cw * dpr); el.height = Math.round(ch * dpr);
      }
      // The world is at least 360 wide and 520 tall, whatever shape the window is.
      const scale = Math.min(cw / 360, ch / 520) || 1;
      const W = cw / scale, H = ch / scale, wide = Math.min(W - 50, 520), left = (W - wide) / 2, y = H - 100;
      const w = world.current;
      // Keep positions in the river if the window changes shape mid-run.
      if (view.current.left !== left && w.x !== null) {
        const shift = (x: number) => left + ((x - view.current.left) / view.current.wide) * wide;
        w.x = shift(w.x); w.aim = w.aim === null ? null : shift(w.aim);
        for (const t of w.things) t.x = shift(t.x);
      }
      view.current = { scale, left, wide };
      w.x ??= left + wide / 2;
      let crashed = false;
      if (phase === 'play') {
        const speed = 220 + Math.min(w.d / 25, GOAL) * 0.4;
        w.d += speed * dt;
        const aim = clamp(w.aim ?? w.x, left + 18, left + wide - 18);
        w.x += (aim - w.x) * Math.min(1, dt * 9);
        for (const t of w.things) t.y += speed * dt;
        w.things = w.things.filter((t) => t.y < H + 60);
        w.gap -= speed * dt;
        if (w.gap <= 0 && w.d / 25 < GOAL - 30) {
          const type = (['log', 'rock', 'fish'] as const)[Math.floor(Math.random() * 3)];
          const tw = type === 'log' ? 90 + Math.random() * 50 : type === 'rock' ? 46 + Math.random() * 26 : 58;
          const th = type === 'log' ? 28 : type === 'rock' ? tw * 0.85 : 30;
          // Every other one heads for the boat, so sitting still never wins.
          const at = Math.random() < 0.5 ? w.x : left + Math.random() * wide;
          w.things.push({ type, w: tw, h: th, x: clamp(at, left + tw / 2 + 4, left + wide - tw / 2 - 4), y: -40 });
          w.gap = 180 + Math.random() * 120;
        }
        // Only the hull counts, not the oars.
        crashed = w.things.some((t) => Math.abs(t.x - w.x!) < t.w / 2 + 9 && Math.abs(t.y - y) < t.h / 2 + 38);
      }
      const points = Math.min(GOAL, Math.floor(w.d / 25));
      c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      river(c, W, H, left, wide, w.d);
      const line = y - 48 - (GOAL * 25 - w.d);                        // finish line
      if (line > -20) for (let i = 0; i * 14 < wide; i++) for (let j = 0; j < 2; j++) {
        c.fillStyle = (i + j) % 2 ? '#fffff8' : INK;
        c.fillRect(left + i * 14, line - j * 14, Math.min(14, wide - i * 14), 14);
      }
      for (const t of w.things) obstacle(c, t, w.d);
      boat(c, w.x, y, w.d);
      // Where the next obstacle is compared with the boat, for the automated test that plays the game.
      const next = w.things.filter((t) => t.y - t.h / 2 < y + 50).sort((a, b) => b.y - a.y)[0];
      el.dataset.next = next ? `${Math.round(next.x)},${Math.round(next.w)}` : '';
      el.dataset.river = `${left},${wide},${scale}`;
      if (phase === 'play') {
        setScore(points);
        if (crashed) return setPhase('over');
        if (points >= GOAL) return setPhase('won');
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    const watch = new ResizeObserver(() => { cancelAnimationFrame(frame); before = performance.now(); frame = requestAnimationFrame(draw); });
    watch.observe(el);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [active, phase]);

  return (
    <div ref={box} className="game river" tabIndex={-1} aria-label="Rowing" role="group">
      <canvas ref={canvas} aria-hidden="true" onPointerMove={(e) => steer(e.clientX)} onPointerDown={(e) => steer(e.clientX)} />
      <p className="score">Score {score} / {GOAL}</p>
      {phase === 'play' && score < 25 && <p className="tip">Move your mouse or drag to steer</p>}
      <Overlay phase={phase} title="Rowing" how={`Steer with your mouse or finger. Dodge everything and reach ${GOAL} points.`} crash="Splash! You hit something." score={score} goal={GOAL} onStart={start} />
    </div>
  );
}
