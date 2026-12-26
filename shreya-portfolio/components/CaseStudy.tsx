'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { projects, type Block, type Project } from '@/lib/projects';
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
  return <p><a href={b.link}>{b.label}</a></p>;
}

function Meta({ p }: { p: Project }) {
  return (
    <>
      <dl>{p.meta.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      {p.files.length > 0 && (<><h2 className="label">Files</h2><ul>{p.files.map((f) => <li key={f.href}><a href={f.href} target="_blank" rel="noreferrer">{f.label} ↗</a></li>)}</ul></>)}
    </>
  );
}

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
      for (const s of p.sections) if ((document.getElementById(s.id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.35) current = s.id;
      if (max - scrollY < 4) current = p.sections[p.sections.length - 1].id;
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

  const step = (x: Project, label: string) => (
    <Link href={`/work/${x.slug}/`} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(`/work/${x.slug}/`); }}>
      <span>{label}</span> {x.short}
    </Link>
  );

  return (
    <>
      <div ref={bar} className="progress" aria-hidden="true" />
      <div className="columns case">
        <aside className="left" aria-label="Project overview">
          <Meta p={p} />
        </aside>
        <article className="center">
          <h1 tabIndex={-1}>{p.title}</h1>
          <p className="lede">{p.blurb}</p>
          <div className="meta-inline"><Meta p={p} /></div>
          <figure className="hero"><Img name={p.cover} alt={p.coverAlt} eager /></figure>
          {p.sections.map((s) => (
            <section key={s.id} id={s.id} tabIndex={-1} aria-labelledby={`${s.id}-h`} className="reveal">
              <h2 id={`${s.id}-h`}>{s.title}</h2>
              {s.blocks.map((b, n) => <B key={n} b={b} />)}
            </section>
          ))}
          <nav className="pager" aria-label="More projects">{step(prev, '← Back')}{step(next, 'Next →')}</nav>
        </article>
        <aside className="right">
          <nav aria-label="On this page">
            <h2 className="label">Contents</h2>
            <ol>{p.sections.map((s) => <li key={s.id}><a href={`#${s.id}`} onClick={jump(s.id)} aria-current={here === s.id ? 'location' : undefined}>{s.title}</a></li>)}</ol>
          </nav>
        </aside>
      </div>
    </>
  );
}
