'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { cards, hrefOf, isPlay, playground, projects, type Block, type Project } from '@/lib/projects';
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
  if ('sw' in b) return <ul className="swatches">{b.sw.map(([hex, name, use]) => <li key={hex}><span style={{ background: hex }} aria-hidden="true" /><strong>{name}</strong> {hex}<br />{use}</li>)}</ul>;
  if ('quote' in b) return <blockquote>{b.quote}</blockquote>;
  if ('note' in b) return <p className="note">{b.note}</p>;
  return <p><a className="here" href={b.link}>{b.label}</a></p>;
}

/** The facts about a project: what it is, who did what, and when. */
function Overview({ p }: { p: Project }) {
  return (
    <div className="glance">
      <h2 className="label">PROJECT OVERVIEW</h2>
      <p className="lead">{p.blurb}</p>
      <dl className="facts">
        {p.meta.map(([t, d]) => (
          <div key={t}>
            <dt>{t}</dt>
            {(Array.isArray(d) ? d : [d]).map((x) => <dd key={x}>{x}</dd>)}
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A project's own files. `filesTitle` puts them in a box, for work whose research is worth opening. */
function Files({ p }: { p: Project }) {
  if (!p.files.length) return null;
  return (
    <div className={p.filesTitle ? 'filebox research' : 'filebox'}>
      <h2 className="label">{p.filesTitle ?? 'FILES:'}</h2>
      <ul className="files">
        {p.files.map((f) => (
          <li key={f.href}>
            <a className="here" href={f.href} target="_blank" rel="noreferrer">{f.label.replace(/\s*\(.*\)$/, '')} ↗<span className="sr"> (opens in a new tab)</span></a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function CaseStudy({ project: p }: { project: Project }) {
  const go = useGo();
  const bar = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(p.sections[0].id);
  const list = isPlay(p.slug) ? playground : projects;
  const i = list.findIndex((x) => x.slug === p.slug);
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];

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
    e.currentTarget.closest('details')?.removeAttribute('open');
    el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    el?.focus({ preventScroll: true });
  };

  const step = (x: Project, label: string, back = false) => (
    <Link className="step" href={hrefOf(x.slug)} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(hrefOf(x.slug), null, back); }}
      data-cursor={`${back ? 'Previous' : 'Next'}: ${cards[x.slug].title}`}>
      {label}<span className="sr">: {x.name}</span>
    </Link>
  );

  const contents = (
    <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} onClick={jump(s.id)} aria-current={here === s.id ? 'location' : undefined}>{s.title}</a></li>)}</ol>
  );

  // Left: what you use to find things (files, then sections). Right: ways to other pages.
  const left = (
    <>
      <Files p={p} />
      <nav className="toc" aria-label="Table of contents">
        <h2 className="label">Table of Contents:</h2>
        {contents}
      </nav>
    </>
  );

  const right = <nav className="pager" aria-label="More projects">{step(next, 'Next →')}{step(prev, '← Previous', true)}</nav>;

  return (
    <Frame kind="case" left={left} right={right}>
      <div ref={bar} className="progress" aria-hidden="true" />
      <h1 className="title" tabIndex={-1}>{p.heading}</h1>
      <figure className="hero"><Img name={p.cover} alt={p.coverAlt} eager /></figure>
      {p.headline && <p className="headline">{p.headline}</p>}
      {p.filesNote && <p className="pointer"><span aria-hidden="true">←</span> {p.filesNote}</p>}
      <Overview p={p} />
      {/* Narrow screens have no left column, so the files and the section list sit here. */}
      <div className="narrow-only">
        <Files p={p} />
        <details className="jump">
          <summary>Table of Contents</summary>
          {contents}
        </details>
      </div>
      {p.sections.map((s) => (
        <section key={s.id} id={s.id} tabIndex={-1} aria-labelledby={`${s.id}-h`}>
          <h2 className="sub-head" id={`${s.id}-h`}>{s.title}</h2>
          {s.blocks.map((b, n) => <B key={n} b={b} />)}
        </section>
      ))}
      <nav className="pager bottom" aria-label="Next project">{step(prev, '← Previous', true)}{step(next, 'Next →')}</nav>
    </Frame>
  );
}
