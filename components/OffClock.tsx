'use client';
import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { site } from '@/lib/site';

/** "Off the clock": one small thing to play with for each hobby. */
export function OffClock() {
  return (
    <section className="off" aria-labelledby="off-title">
      <h2 className="sub-head" id="off-title">Off the clock</h2>
      <p>I love arts and crafts. In my downtime I paint, bike, row and try different coffee shops. Go on, try them:</p>
      <div className="toys">
        <Paint />
        <Bike />
        <Boat />
        <Coffee />
      </div>
      <p><a className="here" href={`mailto:${site.email}?subject=${encodeURIComponent('A coffee shop you should try')}`}>Know a good coffee shop? Send it my way →</a></p>
    </section>
  );
}

function Toy({ name, wide, children }: { name: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={`card toy ${wide ? 'wide' : ''}`}>
      <h3 className="card-top">{name}</h3>
      {children}
    </div>
  );
}

const inks = [['Red', '#f33a39'], ['Olive', '#acb31e'], ['Blue', '#434cd2'], ['Black', '#262625']];
const tools = ['Brush', 'Hearts', 'Stars', 'Flowers'] as const;
type Tool = (typeof tools)[number];
type Spot = { x: number; y: number };

function stamp(c: CanvasRenderingContext2D, tool: Tool, { x, y }: Spot, r: number) {
  c.save();
  c.translate(x, y);
  c.rotate((Math.random() - 0.5) * 0.7);
  c.beginPath();
  if (tool === 'Hearts') {
    c.moveTo(0, r * 0.9);
    c.bezierCurveTo(-r * 1.7, -r * 0.2, -r * 0.7, -r * 1.3, 0, -r * 0.4);
    c.bezierCurveTo(r * 0.7, -r * 1.3, r * 1.7, -r * 0.2, 0, r * 0.9);
  } else if (tool === 'Stars') {
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? r * 0.45 : r;
      c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      c.moveTo(Math.cos(a) * r * 0.6 + r * 0.42, Math.sin(a) * r * 0.6);
      c.arc(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.42, 0, Math.PI * 2);
    }
  }
  c.fill();
  if (tool === 'Flowers') { c.fillStyle = '#fffff8'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

function Paint() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<Spot | null>(null);
  const [ink, setInk] = useState(inks[0][1]);
  const [tool, setTool] = useState<Tool>('Brush');
  const [blank, setBlank] = useState(true);

  const pen = (color: string) => {
    const c = canvas.current!.getContext('2d')!;
    c.fillStyle = c.strokeStyle = color;
    c.lineWidth = 16; c.lineCap = c.lineJoin = 'round';
    return c;
  };
  const at = (e: PointerEvent) => {
    const el = canvas.current!, b = el.getBoundingClientRect();
    return { x: ((e.clientX - b.left) * el.width) / b.width, y: ((e.clientY - b.top) * el.height) / b.height };
  };
  const mark = (to: Spot, start: boolean) => {
    const c = pen(ink), from = last.current;
    if (tool === 'Brush') {
      c.beginPath();
      const a = start || !from ? to : from;
      c.moveTo(a.x, a.y); c.lineTo(to.x + 0.1, to.y); c.stroke();
    } else {
      if (!start && from && Math.hypot(to.x - from.x, to.y - from.y) < 70) return;
      stamp(c, tool, to, 28);
    }
    last.current = to;
    setBlank(false);
  };

  // A burst of random shapes, for a quick picture without drawing.
  const surprise = () => {
    const { width, height } = canvas.current!;
    for (let i = 0; i < 16; i++) {
      const c = pen(inks[Math.floor(Math.random() * inks.length)][1]);
      stamp(c, tools[1 + Math.floor(Math.random() * 3)], { x: 40 + Math.random() * (width - 80), y: 40 + Math.random() * (height - 80) }, 16 + Math.random() * 34);
    }
    setBlank(false);
  };
  const clear = () => {
    const el = canvas.current!;
    el.getContext('2d')!.clearRect(0, 0, el.width, el.height);
    setBlank(true);
  };

  return (
    <Toy name="Paint + craft" wide>
      <div className="easel">
        <canvas ref={canvas} className="paint" width={900} height={440} role="img" aria-label="A blank canvas to paint on. The Surprise me button makes a picture for you."
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); mark(at(e), true); }}
          onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) mark(at(e), false); }} />
        {blank && <span className="hint" aria-hidden="true">Paint me something</span>}
      </div>
      <div className="kit">
        {inks.map(([name, value]) => (
          <button key={name} type="button" className="ink" style={{ background: value }} aria-label={`${name} paint`} aria-pressed={ink === value} onClick={() => setInk(value)} />
        ))}
        <span className="gap-x" />
        {tools.map((t) => (<button key={t} type="button" className="chip" aria-pressed={tool === t} onClick={() => setTool(t)}>{t}</button>))}
        <span className="gap-x" />
        <button type="button" className="chip" onClick={surprise}>Surprise me</button>
        <button type="button" className="chip" onClick={clear}>Clear</button>
      </div>
    </Toy>
  );
}

/** Where something is after `n` moves: five stops, then back to the start without sliding backwards. */
const lap = (n: number) => ({ className: `mover ${n && n % 5 === 0 ? 'reset' : ''}`, style: { left: `${4 + (n % 5) * 15}%` } });
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Bike() {
  const [n, setN] = useState(0);
  const spin = { transform: `rotate(${n * 360}deg)` };
  return (
    <Toy name="Bike">
      <button type="button" className="scene" data-cursor="Pedal" aria-label="Pedal the bike" onClick={() => setN(n + 1)}>
        <span {...lap(n)}>
          <svg viewBox="0 0 100 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            {[20, 80].map((x) => (
              <g key={x}><circle cx={x} cy="44" r="17" /><g className="spokes" style={spin}><path d={`M${x - 17} 44h34M${x} 27v34`} strokeWidth="1.4" /></g></g>
            ))}
            <path d="M20 44 36 22h32L50 44H20M36 22l14 22M80 44 66 15h9M30 17h12" stroke="#f33a39" />
          </svg>
        </span>
        <span className="road" />
      </button>
      <p aria-live="polite">{n ? `${count(n, 'pedal')} down the trail.` : 'Tap to pedal.'}</p>
    </Toy>
  );
}

function Boat() {
  const [n, setN] = useState(0);
  return (
    <Toy name="Row">
      <button type="button" className="scene water" data-cursor="Row" aria-label="Row the boat" onClick={() => setN(n + 1)}>
        <span {...lap(n)}>
          <svg viewBox="0 0 100 64" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="47" cy="17" r="7" />
            <path d="M47 24l-4 18M46 29l13 7" />
            <path d="M6 42h88c-8 9-17 12-30 12H34C20 54 11 50 6 42Z" fill="#f33a39" stroke="#f33a39" />
            <g key={n} className={n ? 'oar pull' : 'oar'}><path d="M68 28 34 56" /><path d="M36 54l-8 7" strokeWidth="7" /></g>
          </svg>
        </span>
        <span className="waves" />
      </button>
      <p aria-live="polite">{n ? `${count(n, 'stroke')}. Keep going!` : 'Tap to row.'}</p>
    </Toy>
  );
}

const drinks = ['a cortado', 'an iced lavender latte', 'a matcha latte', 'a pour-over', 'a honey cinnamon latte', 'a chai latte', 'an affogato'];

function Coffee() {
  const [full, setFull] = useState(0);
  const [drink, setDrink] = useState(0);
  const pour = () => {
    if (full === 3) return setFull(0);
    if (full === 2) setDrink((d) => (d + 1 + Math.floor(Math.random() * (drinks.length - 1))) % drinks.length);
    setFull(full + 1);
  };
  return (
    <Toy name="Coffee">
      <button type="button" className="scene" data-cursor={full === 3 ? 'Refill' : 'Pour'} aria-label={full === 3 ? 'Empty the cup' : 'Pour some coffee'} onClick={pour}>
        <svg className="cup" viewBox="0 0 100 80" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <clipPath id="cup-shape"><path d="M24 30h46v26a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16Z" /></clipPath>
          <g clipPath="url(#cup-shape)"><rect className="coffee" x="20" y="30" width="56" height="44" fill="#8a5a3b" stroke="none" style={{ transform: `translateY(${44 - full * 13}px)` }} /></g>
          <path d="M24 30h46v26a16 16 0 0 1-16 16H40a16 16 0 0 1-16-16Z" />
          <path d="M70 37h5a9 9 0 0 1 0 18h-5" />
          {full === 3 && <g className="steam" strokeWidth="2.4"><path d="M36 22c-5-5 5-8 0-14" /><path d="M47 22c-5-5 5-8 0-14" /><path d="M58 22c-5-5 5-8 0-14" /></g>}
        </svg>
      </button>
      <p aria-live="polite">{full === 3 ? `Next to try: ${drinks[drink]}.` : full ? 'A little more…' : 'Tap to pour.'}</p>
    </Toy>
  );
}
