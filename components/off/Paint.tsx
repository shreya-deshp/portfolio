'use client';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { sendDrawing } from './sendMail';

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

export function Paint() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<Spot | null>(null);
  const [ink, setInk] = useState(inks[0][1]);
  const [tool, setTool] = useState<Tool>('Brush');
  const [blank, setBlank] = useState(true);
  const [mail, setMail] = useState<'ready' | 'sending' | 'sent' | 'failed'>('ready');
  const cancel = useRef<(() => void) | null>(null);
  useEffect(() => () => cancel.current?.(), []);
  // A changed picture can be sent again.
  const changed = () => setMail((m) => (m === 'sending' ? m : 'ready'));
  const send = () => {
    setMail('sending');
    cancel.current = sendDrawing(canvas.current!, (ok) => setMail(ok ? 'sent' : 'failed'));
  };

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
    changed();
  };

  // A burst of random shapes, for a quick picture without drawing.
  const surprise = () => {
    const { width, height } = canvas.current!;
    for (let i = 0; i < 16; i++) {
      const c = pen(inks[Math.floor(Math.random() * inks.length)][1]);
      stamp(c, tools[1 + Math.floor(Math.random() * 3)], { x: 40 + Math.random() * (width - 80), y: 40 + Math.random() * (height - 80) }, 16 + Math.random() * 34);
    }
    setBlank(false);
    changed();
  };
  const clear = () => {
    const el = canvas.current!;
    el.getContext('2d')!.clearRect(0, 0, el.width, el.height);
    setBlank(true);
    changed();
  };

  return (
    <>
      <div className="easel">
        <div className="sheet">
          <canvas ref={canvas} className="paint" width={900} height={440} role="img" aria-label="A blank canvas to paint on. The Surprise me button makes a picture for you."
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); mark(at(e), true); }}
            onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) mark(at(e), false); }} />
          {blank && <span className="hint" aria-hidden="true">Paint me something</span>}
        </div>
      </div>
      <div className="kit">
        {inks.map(([name, value]) => (
          <button key={name} type="button" className="ink" style={{ background: value }} aria-label={`${name} paint`} aria-pressed={ink === value} onClick={() => setInk(value)} />
        ))}
        {tools.map((t) => (<button key={t} type="button" className="chip" aria-pressed={tool === t} onClick={() => setTool(t)}>{t}</button>))}
        <span className="kit-end">
          <button type="button" className="chip" onClick={surprise}>Surprise me</button>
          <button type="button" className="chip" onClick={clear}>Clear</button>
        </span>
        <span className="send-row">
          <button type="button" className="chip send" onClick={send} disabled={blank || mail === 'sending' || mail === 'sent'}>
            {mail === 'sending' ? 'Sending…' : mail === 'sent' ? 'Sent, thank you!' : 'Send it to me →'}
          </button>
        </span>
        <span className={mail === 'failed' ? 'send-note' : 'sr'} role="status">{mail === 'failed' ? 'That didn’t go through. Try again in a bit.' : mail === 'sent' ? 'Your drawing was sent.' : ''}</span>
      </div>
    </>
  );
}
