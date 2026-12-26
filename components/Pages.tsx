'use client';
import Link from 'next/link';
import { useState } from 'react';
import { asset } from '@/lib/asset';
import { cards, explanatory, playground, projects } from '@/lib/projects';
import { site } from '@/lib/site';
import { Frame } from './Frame';
import { useGo } from './nav';
import { CardTop, Img, ProjectCard } from './ProjectCard';

function Profile({ links = true, more = false }: { links?: boolean; more?: boolean }) {
  const go = useGo();
  const link = (href: string) => (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(href); };
  return (
    <section aria-label="Profile">
      <h2 className="label olive">PROFILE</h2>
      <p>Hi!</p>
      <p>I’m Shreya Deshpande, a <strong>graphic design + HCI + advertising student</strong> at Virginia Tech.</p>
      {more && <p><Link className="more" href="/about/" onClick={link('/about/')}>Learn more <span aria-hidden="true">→</span></Link></p>}
      {links && (
        <>
          <p className="gap"><Link className="red" href="/contact/" onClick={link('/contact/')}>CONTACT</Link></p>
          <p><Link className="red" href="/resume/" onClick={link('/resume/')}>RESUME</Link></p>
        </>
      )}
    </section>
  );
}

/** Home: three picked projects, then the two ways in. */
const picked = ['trace', 'pre-faint', 'national-gallery-of-art'].map((slug) => projects.find((p) => p.slug === slug)!);

export function Home() {
  const go = useGo();
  const door = (href: string) => (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(href); };
  return (
    <Frame left={<Profile more />}>
      <h1 className="title" tabIndex={-1}>SELECTED WORK</h1>
      <div className="cards">
        {picked.map((p, i) => <ProjectCard key={p.slug} p={p} n={i + 1} eager={i === 0} wide={i === 0} jump={false} />)}
      </div>
      <p className="doors">
        <Link className="button" href="/work/" onClick={door('/work/')}>All UX design →</Link>
        <Link className="button" href="/playground/" onClick={door('/playground/')}>Playground →</Link>
      </p>
    </Frame>
  );
}

/** UX Design: every project, one card each. */
export function Work() {
  const xai = cards[explanatory.id];
  return (
    <Frame left={<Profile />}>
      <h1 className="title" tabIndex={-1}>UX DESIGN</h1>
      <div className="cards">
        {projects.map((p, i) => <ProjectCard key={p.slug} p={p} n={i + 1} eager={i < 2} />)}
        <article className="card" id={explanatory.id} tabIndex={-1}>
          <CardTop n={projects.length + 1} tag={xai.tag} />
          <figure><Img name={explanatory.img} alt={explanatory.alt} /></figure>
          <h2>{xai.title}</h2>
          <p>{xai.line}</p>
        </article>
      </div>
    </Frame>
  );
}

export function Playground() {
  return (
    <Frame left={<Profile />}>
      <h1 className="title" tabIndex={-1}>PLAYGROUND</h1>
      <div className="cards">
        {playground.map((x, i) => (
          <article key={x.id} className="card" id={x.id} tabIndex={-1}>
            <CardTop n={i + 1} tag={cards[x.id].tag} />
            <figure><Img name={x.img} alt={x.alt} /></figure>
            <h2>{cards[x.id].title}</h2>
            <p>{cards[x.id].line}</p>
            <ul className="plain">{x.links.map((l) => <li key={l.href}><a className="here" href={l.href} target="_blank" rel="noreferrer">{l.label}</a></li>)}</ul>
          </article>
        ))}
      </div>
    </Frame>
  );
}

export function About() {
  const left = (
    <>
      <h2 className="label olive">STUDYING</h2>
      <p>Graphic Design, Virginia Tech. Minors in HCI and Advertising. Expected 2028.</p>
      <h2 className="label olive">SKILLS</h2>
      <p>Figma, Adobe Suite, branding, logo design, user research, wireframing and prototyping, SVG, HTML</p>
    </>
  );
  return (
    <Frame kind="prose" left={left}>
      <h1 className="title" tabIndex={-1}>About</h1>
      <p>I’m focused on how people actually think, feel and interact with brands, and I love turning it into design that feels intuitive, human and visually meaningful.</p>
      <p>Whether I’m building brand systems, crafting interfaces or refining tiny details, I care most about making design that works for the people who use it.</p>
      <p>This year I interned in Technology &amp; Digital Services at the National Gallery of Art. Before that I designed interactive exhibit components at Virginia Tech’s Institute for Creativity, Arts, and Technology, and interned in UX design at Explanatory AI. I also work as a gallery assistant at Perspective Gallery, where I lead a weekly painting workshop.</p>
      <h2 className="sub-head">What I’ve learned to do</h2>
      <dl className="rows">
        <div><dt>Let research argue</dt><dd>Let the research argue with the concept, even when it was my own idea. (Trace)</dd></div>
        <div><dt>Design for trust</dt><dd>Design for trust as much as usability. (National Gallery of Art)</dd></div>
        <div><dt>Start accessible</dt><dd>Accessibility has to be foundational, not added later. (Weather.gov)</dd></div>
        <div><dt>Watch people use it</dt><dd>What feels intuitive to you may not feel intuitive to others. (Spectral)</dd></div>
      </dl>
    </Frame>
  );
}

const jobs: [string, string, string, string[]][] = [
  ['Digital Services Intern', 'National Gallery of Art · Washington, D.C.', 'Jun – Aug 2026', ['Interned on the project management team, researching and prototyping agentic AI applications to improve operational efficiency', 'Built and tested a prototype showing how AI agents coordinate tasks and share information across teams', 'Researched AI use across Digital Services (8 staff interviews, 39-entry use case registry) and designed five personas for an AI training program', 'Worked within brand guidelines and government graphic standards']],
  ['Interactive Exhibit Design Assistant', 'VT Institute for Creativity, Arts, and Technology · Blacksburg, VA', 'Jan – May 2026', ['Designed digital and interactive components for a USDA-grant museum exhibit on soil health', 'Guided the visual direction of graphic and illustrative elements to boost visitor engagement', 'Supported educational outreach for the Science Museum of Western Virginia']],
  ['UX Design Intern', 'Explanatory AI · Tysons Corner, VA', 'Aug 2025 – Mar 2026', ['Designed brand assets, including company logos and scalable SVGs', 'Animated an interactive multi-agent collaboration sequence for the decision intelligence platform', 'Wireframed and prototyped the landing page; tested the AI models', 'Contributed to the company brand guide']],
  ['Gallery Assistant', 'Perspective Gallery at Virginia Tech', 'Mar 2025 – present', ['Greet patrons, assist with installations and receptions, and lead a weekly painting workshop']],
  ['Graphic Design Intern', 'Ukraine Sunday School · Leeds, UK · remote', 'Feb – Sep 2024', ['Built a website with curricular information, school news and staff contacts', 'Designed a logo in Adobe Illustrator for school merchandise']],
  ['Founder', 'Your Logo · freelance · Virginia', 'Mar 2023 – Jan 2024', ['Founded a freelance logo design studio for startups', 'Delivered 100+ logos within two months of launch']],
];

export function Resume() {
  const left = (
    <>
      <p><a className="here" href={asset('Shreya_Deshpande_Resume.pdf')} download>Download PDF</a></p>
      <h2 className="label olive">EDUCATION</h2>
      <p>Virginia Tech, Graphic Design. Minors: HCI, Advertising. Expected 2028. GPA 3.98.</p>
      <h2 className="label olive">SKILLS</h2>
      <p>Adobe Suite, Figma, branding, logo design, user research, wireframing and prototyping, SVGs, HTML</p>
    </>
  );
  return (
    <Frame kind="prose" left={left}>
      <h1 className="title" tabIndex={-1}>Resume</h1>
      {jobs.map(([title, where, when, bullets]) => (
        <section key={title} className="job">
          <h2>{title}</h2>
          <p className="muted">{where} · {when}</p>
          <ul>{bullets.map((b) => <li key={b}>{b}</li>)}</ul>
        </section>
      ))}
    </Frame>
  );
}

export function Contact() {
  const [state, setState] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setState('Copied'); }
    catch { setState('Couldn’t copy. Select the address instead.'); }
  };
  return (
    <Frame kind="prose" left={<Profile links={false} />}>
      <h1 className="title" tabIndex={-1}>Contact</h1>
      <p className="lead">Open to design internships and collaborations.</p>
      <dl className="rows contact">
        <div>
          <dt>Email</dt>
          <dd>
            <a className="here email" href={`mailto:${site.email}`}>{site.email}</a>{' '}
            <button type="button" className="button" onClick={copy} aria-label="Copy email">Copy</button>{' '}
            <span role="status">{state}</span>
          </dd>
        </div>
        <div><dt>LinkedIn</dt><dd><a className="here" href={site.linkedin} target="_blank" rel="noreferrer">in/-shreya-deshpande</a></dd></div>
        <div><dt>Resume</dt><dd><a className="here" href={asset('Shreya_Deshpande_Resume.pdf')} download>Download PDF</a></dd></div>
      </dl>
    </Frame>
  );
}
