'use client';
import Link from 'next/link';
import { createContext, useContext, useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { explanatory, playground, projects } from '@/lib/projects';
import { nav, site } from '@/lib/site';
import { Mark } from './Mark';
import { reducedMotion, useGo } from './nav';

export type ShellState = {
  path: string;
  keysOn: boolean;
  pressed: string;
  menu: boolean;
  toggleMenu: () => void;
  toggleHelp: () => void;
  home: (e: MouseEvent) => void;
  cover: () => void;
};
export const ShellContext = createContext<ShellState>(null!);

const modified = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0;

/** Three columns: overview on the left, the work in the middle, pages on the right. */
export function Frame({ kind = '', left, right, children }: { kind?: string; left?: ReactNode; right?: ReactNode; children: ReactNode }) {
  return (
    <div className={`columns ${kind}`}>
      <Brand />
      <aside className="left" aria-label={kind === 'case' ? 'Project files and contents' : 'Profile'}>
        <div className="side">{left}</div>
        <Clock />
      </aside>
      <aside className="right" aria-label="Pages">
        <Pages />
        {right && <div className="side">{right}</div>}
        <p className="updated">Last Updated {site.updated}</p>
      </aside>
      <main id="main" className="center">{children}</main>
    </div>
  );
}

function Brand() {
  const { path, home, menu, toggleMenu } = useContext(ShellContext);
  const go = useGo();
  // Only a single project's page gets a Back link, to the list it belongs to.
  const section = /^\/(work|playground)\/./.exec(path)?.[1];
  const name = site.name.toUpperCase();
  return (
    <header className="masthead">
      <a className="brand" href="/" onClick={home}>
        <span className="sr">{name} PORTFOLIO</span>
        <Mark />
        <span aria-hidden="true">{[...name].map((c, i) => <span key={i} data-l>{c}</span>)}</span>
      </a>
      {section && (
        <a className="back-btn" href={`/${section}/`} aria-label={`Back to ${section === 'work' ? 'UX Design' : 'Playground'}`}
          onClick={(e) => { if (modified(e)) return; e.preventDefault(); go(`/${section}/`, null, true); }}>
          <span aria-hidden="true">←</span><span className="back-word" aria-hidden="true"> Back</span>
        </a>
      )}
      <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="nav" onClick={toggleMenu}>{menu ? 'Close' : 'Menu'}</button>
    </header>
  );
}

type Item = { id: string; name: string; href: string };

/** The "PAGES:" index. Keycaps are part of the menu, so the shortcuts are never hidden. */
function Pages() {
  const { path, keysOn, pressed, menu, toggleHelp, cover } = useContext(ShellContext);
  const go = useGo();
  const expanded = !/^\/(work|playground)\/./.test(path); // hidden on a single project's page
  const lists: Record<string, Item[]> = {
    w: [...projects.map((p) => ({ id: `p-${p.slug}`, name: p.slug === 'weather-gov' ? 'NOAA Website Redesign' : p.slug === 'national-gallery-of-art' ? 'The National Gallery of Art' : p.name, href: `/work/${p.slug}/` })),
      { id: explanatory.id, name: explanatory.name, href: '/work/' }],
    p: playground.map((x) => ({ id: `p-${x.slug}`, name: x.name, href: `/playground/${x.slug}/` })),
  };

  // On a page that shows the entry, scroll to it. Anywhere else, open the page that has it.
  const pick = (item: Item) => (e: MouseEvent) => {
    if (modified(e)) return;
    e.preventDefault();
    const el = document.getElementById(item.id);
    if (!el) return go(item.href);
    if (menu) toggleMenu();
    el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  };
  const { toggleMenu } = useContext(ShellContext);
  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  return (
    <nav id="nav" aria-label="Main" className={`pages ${menu ? 'open' : ''}`}>
      <p className="pages-title">PAGES:</p>
      <ul>
        {nav.map((n) => (
          <li key={n.key} className={`group-${n.key}`}>
            <Link
              className="page"
              href={n.href}
              onClick={(e) => { if (modified(e)) return; e.preventDefault(); if (n.href === '/') return cover(); go(n.href); }}
              aria-current={active(n.href) ? 'page' : undefined}
              aria-keyshortcuts={keysOn ? n.key.toUpperCase() : undefined}
            >
              <kbd aria-hidden="true" className={pressed === n.key ? 'down' : ''}>{n.key.toUpperCase()}</kbd>
              <span>{n.label}</span>
            </Link>
            {expanded && lists[n.key] && (
              <ul className="sub" aria-label={`${n.label} projects`}>
                {lists[n.key].map((item) => <li key={item.id}><a href={`${item.href}#${item.id}`} onClick={pick(item)}>{item.name}</a></li>)}
              </ul>
            )}
          </li>
        ))}
        <li>
          <button type="button" className="page help-btn" onClick={toggleHelp} aria-haspopup="dialog">
            <kbd aria-hidden="true">?</kbd>
            <span>Shortcuts</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}

function Clock() {
  const [t, setT] = useState('--:--:--');
  useEffect(() => {
    const tick = () => setT(new Date().toLocaleTimeString('en-GB'));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <p className="clock" aria-hidden="true">{t}</p>;
}
