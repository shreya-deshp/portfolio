'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { projects, type Block, type Project } from '@/lib/projects';
import { Frame } from './Frame';
import { reducedMotion, useGo } from './nav';
import { Img } from './ProjectCard';

function B({ b }: { b: Block }) {
  if ('p' in b) return <p>{b.p}</p>;
  if ('h' in b) return <h3>{b.h}</h3>;
  if ('ul' in b) return <ul>{b.ul.map((t) => <li key={t}>{t}</li>)}</ul>;
  if ('dl' in b) return <dl className="rows">{b.dl.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
  if ('img' in b) return <figure className={b.phone ? 'phone' : ''}><Img name={b.img} alt={b.alt} />{b.caption && <figcaption>{b.caption}</figcaption>}</figure>;
  if ('row' in b) return <figure><div className="phones">{b.row.map((r) => <Img key={r.img} name={r.img} alt={r.alt} />)}</div>{b.caption && <figcaption>{b.caption}</figcaption>}</figure>;
  if ('quote' in b) return <blockquote>{b.quote}</blockquote>;
  if ('note' in b) return <p className="note">{b.note}</p>;
  return <p><a className="here" href={b.link}>{b.label}</a></p>;
}

/** "PROJECT OVERVIEW" and "FILES:", as on the original case pages. */
function Overview({ p }: { p: Project }) {
  return (
    <>
      <h2 className="label">PROJECT OVERVIEW</h2>
      <p>{p.blurb}</p>
      {p.meta.map(([t, d]) => <p key={t}><strong>{t}</strong>: {d}</p>)}
      {p.files.length > 0 && (
        <>
          <h2 className="label">FILES:</h2>
          {p.files.map((f) => {
            const name = f.label.replace(/\s*\(.*\)$/, '');
            const lower = name.charAt(0).toLowerCase() + name.slice(1);
            return (
              <p key={f.href}>
                Find the <strong>{lower}</strong>{' '}
                <a className="here" href={f.href} target="_blank" rel="noreferrer">HERE<span className="sr">: {lower} (opens in a new tab)</span></a>
              </p>
            );
          })}
        </>
      )}
    </>
  );
}

// Project names short enough to fit in the cursor's label.
const short: Record<string, string> = {
  trace: 'Trace', 'national-gallery-of-art': 'National Gallery of Art', 'point-of-departure': 'Point of Departure',
  'weather-gov': 'NOAA Redesign', 'pre-faint': 'Pre-Faint Interface',
};

export function CaseStudy({ project: p }: { project: Project }) {
  const go = useGo();
  const bar = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(p.sections[0].id);
  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      let current = p.sections[0].id;
      for (const s of p.sections) if ((document.getElementById(s.id)?.getBoundingClientRect().top ?? 1e9) < 100) current = s.id;
      // Short closing sections can't scroll up to the line: at the bottom, keep the one that was chosen, else the last.
      if (max - scrollY < 4) current = p.sections.find((s) => s.id === document.activeElement?.id)?.id ?? p.sections[p.sections.length - 1].id;
      setHere(current);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(frame); };
  }, [p]);

  const jump = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  };

  const step = (x: Project, label: string, back = false) => (
    <Link className="step" href={`/work/${x.slug}/`} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(`/work/${x.slug}/`, null, back); }}
      data-cursor={`${back ? 'Back' : 'Next'}: ${short[x.slug] ?? x.name}`}>
      {label}<span className="sr">: {x.name}</span>
    </Link>
  );

  const right = (
    <>
      <nav className="pager" aria-label="More projects">{step(next, 'Next →')}{step(prev, '← Back', true)}</nav>
      <nav className="toc" aria-label="Table of contents">
        <h2 className="label">Table of Contents:</h2>
        <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} onClick={jump(s.id)} aria-current={here === s.id ? 'location' : undefined}>{s.title}</a></li>)}</ol>
      </nav>
    </>
  );

  return (
    <Frame kind="case" left={<Overview p={p} />} right={right}>
      <div ref={bar} className="progress" aria-hidden="true" />
      <h1 className="title" tabIndex={-1}>{p.heading}</h1>
      <figure className="hero"><Img name={p.cover} alt={p.coverAlt} eager /></figure>
      {p.headline && <p className="headline">{p.headline}</p>}
      <div className="meta-inline"><Overview p={p} /></div>
      {p.sections.map((s) => (
        <section key={s.id} id={s.id} tabIndex={-1} aria-labelledby={`${s.id}-h`}>
          <h2 className="sub-head" id={`${s.id}-h`}>{s.title}</h2>
          {s.blocks.map((b, n) => <B key={n} b={b} />)}
        </section>
      ))}
      <nav className="pager bottom" aria-label="Next project">{step(prev, '← Back', true)}{step(next, 'Next →')}</nav>
    </Frame>
  );
}
