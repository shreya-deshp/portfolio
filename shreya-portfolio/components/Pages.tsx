'use client';
import { useState } from 'react';
import { asset } from '@/lib/asset';
import { playground, projects } from '@/lib/projects';
import { site } from '@/lib/site';
import { useGo, reducedMotion } from './nav';
import { ProjectCard } from './ProjectCard';

const toId = (id: string) => (e: React.MouseEvent) => {
  e.preventDefault();
  const el = document.getElementById(id);
  el?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
  el?.querySelector<HTMLElement>('a')?.focus({ preventScroll: true });
};

function Index() {
  return (
    <nav aria-label="Project index">
      <h2 className="label">Index</h2>
      <ol>{projects.map((p) => <li key={p.slug}><a href={`#p-${p.slug}`} onClick={toId(`p-${p.slug}`)}>{p.short}</a></li>)}</ol>
    </nav>
  );
}

export function Home() {
  const go = useGo();
  const link = (href: string) => (e: React.MouseEvent) => { e.preventDefault(); go(href); };
  return (
    <div className="columns home">
      <aside className="left" aria-label="Profile">
        <h2 className="label olive">Profile</h2>
        <p>Hi!</p>
        <p>I’m Shreya Deshpande, a <strong>graphic design + HCI + advertising student</strong> at Virginia Tech who loves creating clear, thoughtful, user-centered design.</p>
        <p>I care most about making <strong>design that works for the people who use it</strong>.</p>
        <p><a className="red" href="/about/" onClick={link('/about/')}>More about me</a></p>
        <p><a className="red" href="/resume/" onClick={link('/resume/')}>Résumé</a></p>
        <p><a className="red" href="/contact/" onClick={link('/contact/')}>Contact</a></p>
      </aside>
      <div className="center">
        <h1 tabIndex={-1} className="statement">Graphic and UX design that helps people feel <em>sure</em> of where they are.</h1>
        {projects.map((p, i) => <ProjectCard key={p.slug} p={p} n={i + 1} eager={i === 0} />)}
        <p className="more"><a href="/playground/" onClick={link('/playground/')}>Playground: type, books and experiments →</a></p>
      </div>
      <div className="right"><Index /></div>
    </div>
  );
}

export function Work() {
  return (
    <div className="columns">
      <div className="left"><p>UX, research, brand and interface projects, from internships and coursework.</p></div>
      <div className="center">
        <h1 tabIndex={-1}>Work</h1>
        {projects.map((p, i) => <ProjectCard key={p.slug} p={p} n={i + 1} eager={i === 0} />)}
        <article className="plain">
          <h2><span>{projects.length + 1}.</span> Explanatory AI</h2>
          <p>UX Design Intern at an agentic AI start-up, August 2025 to March 2026. I wireframed and prototyped the landing page, animated a multi-agent collaboration sequence, made brand assets and SVGs, and tested the AI models.</p>
        </article>
      </div>
      <div className="right"><Index /></div>
    </div>
  );
}

export function Playground() {
  return (
    <div className="columns">
      <div className="left"><p>Class and summer-program experiments in type and layout.</p></div>
      <div className="center">
        <h1 tabIndex={-1}>Playground</h1>
        {playground.map((x, i) => (
          <article key={x.id} className="plain" id={x.id}>
            <h2><span>{i + 1}.</span> {x.title}</h2>
            <p>{x.text}</p>
            <ul>{x.links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a></li>)}</ul>
          </article>
        ))}
      </div>
      <aside className="right">
        <nav aria-label="Experiments index"><h2 className="label">Index</h2><ol>{playground.map((x) => <li key={x.id}><a href={`#${x.id}`} onClick={toId(x.id)}>{x.title}</a></li>)}</ol></nav>
      </aside>
    </div>
  );
}

export function About() {
  return (
    <div className="columns">
      <div className="left">
        <dl>
          <div><dt>Studying</dt><dd>Graphic Design, Virginia Tech. Minors in HCI and Advertising. Expected 2028.</dd></div>
          <div><dt>Skills</dt><dd>Figma, Adobe Suite, branding, logo design, user research, wireframing and prototyping, SVG, HTML</dd></div>
        </dl>
      </div>
      <div className="center prose">
        <h1 tabIndex={-1}>About</h1>
        <p className="lede">I’m focused on how people actually think, feel and interact with brands, and I love turning it into design that feels intuitive, human and visually meaningful.</p>
        <p>Whether I’m building brand systems, crafting interfaces or refining tiny details, I care most about making design that works for the people who use it.</p>
        <p>This year I interned in Technology &amp; Digital Services at the National Gallery of Art. Before that I designed interactive exhibit components at Virginia Tech’s Institute for Creativity, Arts, and Technology, and interned in UX design at Explanatory AI. I also work as a gallery assistant at Perspective Gallery, where I lead a weekly painting workshop.</p>
        <h2>What I’ve learned to do</h2>
        <dl className="rows">
          <div><dt>Let research argue</dt><dd>Let the research argue with the concept, even when it was my own idea. (Trace)</dd></div>
          <div><dt>Design for trust</dt><dd>Design for trust as much as usability. (National Gallery of Art)</dd></div>
          <div><dt>Start accessible</dt><dd>Accessibility has to be foundational, not added later. (Weather.gov)</dd></div>
          <div><dt>Watch people use it</dt><dd>What feels intuitive to you may not feel intuitive to others. (Spectral)</dd></div>
        </dl>
      </div>
      <div className="right" />
    </div>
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
  return (
    <div className="columns">
      <div className="left">
        <p><a className="button" href={asset('Shreya_Deshpande_Resume.pdf')} download>Download PDF ↓</a></p>
        <dl>
          <div><dt>Education</dt><dd>Virginia Tech, Graphic Design. Minors: HCI, Advertising. Expected 2028. GPA 3.98.</dd></div>
          <div><dt>Skills</dt><dd>Adobe Suite, Figma, branding, logo design, user research, wireframing and prototyping, SVGs, HTML</dd></div>
        </dl>
      </div>
      <div className="center">
        <h1 tabIndex={-1}>Résumé</h1>
        {jobs.map(([title, where, when, bullets]) => (
          <section key={title} className="job">
            <h2>{title}</h2>
            <p className="tags">{where} · {when}</p>
            <ul>{bullets.map((b) => <li key={b}>{b}</li>)}</ul>
          </section>
        ))}
      </div>
      <div className="right" />
    </div>
  );
}

export function Contact() {
  const [state, setState] = useState('');
  const copy = async () => {
    try { await navigator.clipboard.writeText(site.email); setState('Copied'); }
    catch { setState('Couldn’t copy. Select the address instead.'); }
  };
  return (
    <div className="columns">
      <div className="left"><p>Open to design internships and collaborations.</p></div>
      <div className="center">
        <h1 tabIndex={-1}>Contact</h1>
        <p className="email"><a href={`mailto:${site.email}`}>{site.email}</a></p>
        <p><button type="button" className="button" onClick={copy}>Copy email</button> <span role="status">{state}</span></p>
        <p><a href={site.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></p>
        <p><a href={asset('Shreya_Deshpande_Resume.pdf')} download>Résumé (PDF) ↓</a></p>
      </div>
      <div className="right" />
    </div>
  );
}
