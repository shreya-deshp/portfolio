'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Overlay, type Phase } from './Overlay';

/** A jump-over-things game in the spirit of the offline dinosaur, on a bike. */
const GOAL = 300;
const JUMP = 680, GRAVITY = 2000;
const INK = '#262625', RED = '#f33a39';

type Thing = { x: number; w: number; h: number; type: number };
type World = { y: number; vy: number; d: number; travelled: number; gap: number; things: Thing[] };

const fresh = (): World => ({ y: 0, vy: 0, d: 0, travelled: 0, gap: 260, things: [] });

function player(c: CanvasRenderingContext2D, x: number, ground: number, w: World) {
  c.save();
  c.translate(x, ground - w.y - 62);
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK;
  for (const cx of [20, 80]) {
    c.lineWidth = 3; c.beginPath(); c.arc(cx, 44, 17, 0, Math.PI * 2); c.stroke();
    c.save(); c.translate(cx, 44); c.rotate(w.travelled / 17); c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(-17, 0); c.lineTo(17, 0); c.moveTo(0, -17); c.lineTo(0, 17); c.stroke(); c.restore();
  }
  c.lineWidth = 3; c.strokeStyle = RED;
  c.stroke(new Path2D('M20 44 36 22h32L50 44H20M36 22l14 22M80 44 66 15h9M30 17h12'));
  c.restore();
}

function obstacle(c: CanvasRenderingContext2D, t: Thing, ground: number) {
  const { x, w, h } = t;
  c.save();
  c.lineWidth = 2.5; c.strokeStyle = INK; c.lineJoin = 'round';
  c.beginPath();
  if (t.type === 0) {                             // cone
    c.moveTo(x, ground); c.lineTo(x + w / 2, ground - h); c.lineTo(x + w, ground); c.closePath();
    c.fillStyle = RED; c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x + w * 0.27, ground - h * 0.45); c.lineTo(x + w * 0.73, ground - h * 0.45);
    c.strokeStyle = '#fffff8'; c.lineWidth = 4; c.stroke();
  } else {                                        // rock
    c.moveTo(x, ground); c.lineTo(x + w * 0.15, ground - h * 0.7); c.lineTo(x + w * 0.55, ground - h);
    c.lineTo(x + w * 0.88, ground - h * 0.6); c.lineTo(x + w, ground); c.closePath();
    c.fillStyle = '#b9b9b0'; c.fill(); c.stroke();
  }
  c.restore();
}

function scenery(c: CanvasRenderingContext2D, W: number, H: number, ground: number, far: number) {
  c.fillStyle = '#f1f1e8'; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#c9c9c0'; c.lineWidth = 2.5; c.lineCap = 'round';
  for (let i = 0; i < 4; i++) {                   // clouds, drifting slowly
    const x = ((i * 230 - far * 0.2) % (W + 120) + W + 120) % (W + 120) - 60, y = 56 + (i % 2) * 44;
    c.beginPath(); c.arc(x, y, 12, Math.PI, 0); c.arc(x + 20, y - 4, 16, Math.PI, 0); c.arc(x + 40, y, 11, Math.PI, 0); c.stroke();
  }
  c.strokeStyle = INK; c.lineWidth = 2; c.setLineDash([14, 10]); c.lineDashOffset = far;
  c.beginPath(); c.moveTo(0, ground + 1); c.lineTo(W, ground + 1); c.stroke(); c.setLineDash([]);
}

export function Runner({ active }: { active: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef(fresh());
  const [phase, setPhase] = useState<Phase>('ready');
  const [score, setScore] = useState(0);

  const start = useCallback(() => {
    world.current = fresh();
    setScore(0);
    setPhase('play');
    box.current?.focus({ preventScroll: true });
  }, []);
  const jump = useCallback(() => {
    const w = world.current;
    if (w.y === 0) w.vy = JUMP;
  }, []);

  // Switching to another activity ends the run.
  useEffect(() => {
    if (active) return;
    world.current = fresh();
    setScore(0);
    setPhase('ready');
  }, [active]);

  useEffect(() => {
    if (phase !== 'play') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
      e.preventDefault();
      if (!e.repeat) jump();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, jump]);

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
      // The world is at least 560 by 360, whatever shape the window is.
      const scale = Math.min(cw / 560, ch / 360) || 1;
      const W = cw / scale, H = ch / scale, ground = H - Math.max(56, H * 0.18), px = 46;
      const w = world.current;
      let crashed = false;
      if (phase === 'play') {
        const speed = 300 + Math.min(w.d / 25, GOAL) * 0.5;
        w.d += speed * dt; w.travelled += speed * dt;
        if (w.y > 0 || w.vy > 0) {
          w.y += w.vy * dt; w.vy -= GRAVITY * dt;
          if (w.y <= 0) { w.y = 0; w.vy = 0; }
        }
        for (const t of w.things) t.x -= speed * dt;
        w.things = w.things.filter((t) => t.x + t.w > 0);
        w.gap -= speed * dt;
        if (w.gap <= 0 && w.d / 25 < GOAL - 30) {
          w.things.push({ x: W + 10, w: 24 + Math.random() * 14, h: 30 + Math.random() * 18, type: Math.random() < 0.5 ? 0 : 1 });
          w.gap = 340 + Math.random() * 260;
        }
        // A forgiving hit box: only the middle of the bike or boat counts.
        crashed = w.things.some((t) => t.x + 4 < px + 72 && t.x + t.w - 4 > px + 22 && w.y < t.h - 8);
      }
      const points = Math.min(GOAL, Math.floor(w.d / 25));
      c.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      scenery(c, W, H, ground, w.travelled);
      const flag = px + 90 + (GOAL * 25 - w.d);
      if (flag < W) {
        c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(flag, ground); c.lineTo(flag, ground - 90); c.stroke();
        c.fillStyle = RED; c.fillRect(flag, ground - 90, 40, 24);
      }
      for (const t of w.things) obstacle(c, t, ground);
      player(c, px, ground, w);
      // Distance to the next obstacle, for the automated test that plays the game.
      const next = w.things.find((t) => t.x + t.w > px + 22);
      el.dataset.gap = next ? String(Math.round(next.x - (px + 72))) : '';
      if (phase === 'play') {
        setScore(points);
        if (crashed) return setPhase('over');
        if (points >= GOAL) return setPhase('won');
      }
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    // The final frame stays on screen; redraw it if the window changes size (full screen, rotation).
    const watch = new ResizeObserver(() => { cancelAnimationFrame(frame); before = performance.now(); frame = requestAnimationFrame(draw); });
    watch.observe(el);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [active, phase]);

  return (
    <div ref={box} className="game" tabIndex={-1} aria-label="Bike ride" role="group">
      <canvas ref={canvas} aria-hidden="true" onPointerDown={() => phase === 'play' && jump()} />
      <p className="score">Score {score} / {GOAL}</p>
      {phase === 'play' && score < 20 && <p className="tip">Tap or press space to jump</p>}
      <Overlay phase={phase} title="Bike ride" how={`Jump the cones and rocks. Reach ${GOAL} points.`} crash="Oof, you crashed!" score={score} goal={GOAL} onStart={start} />
    </div>
  );
}
