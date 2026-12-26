'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { nav, site } from '@/lib/site';
import { Cursor } from './Cursor';
import { Intro } from './Intro';
import { Kinetic } from './Kinetic';
import { GoContext, reducedMotion, store } from './nav';

const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName)
    || (t instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit'].includes(t.type)));

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = norm(usePathname() || '/');
  const dialog = useRef<HTMLDialogElement>(null);
  const arrived = useRef<(() => void) | null>(null);
  const last = useRef(path);
  const [keysOn, setKeysOn] = useState(true);
  const [cursorOn, setCursorOn] = useState(true);
  const [pressed, setPressed] = useState('');
  const [menu, setMenu] = useState(false);
  const [say, setSay] = useState('');

  useEffect(() => {
    setKeysOn(store.get('keys') !== 'off');
    setCursorOn(store.get('cursor') !== 'off');
  }, []);

  const focusHeading = useCallback(() => {
    const h = document.querySelector<HTMLElement>('main h1');
    h?.focus({ preventScroll: true });
    setSay(h?.textContent ?? '');
  }, []);

  const go = useCallback((href: string, from?: HTMLElement | null) => {
    setMenu(false);
    if (dialog.current?.open) dialog.current.close();
    if (norm(href) === path) {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      focusHeading();
      return;
    }
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => { finished: Promise<void> } };
    if (!doc.startViewTransition || reducedMotion()) return router.push(href);
    if (from) from.style.viewTransitionName = 'hero';
    const vt = doc.startViewTransition(() => new Promise<void>((resolve) => {
      arrived.current = resolve;
      router.push(href);
      setTimeout(resolve, 1500);
    }));
    vt.finished.finally(() => { if (from) from.style.viewTransitionName = ''; });
  }, [path, router, focusHeading]);

  // After a route change: finish the transition and move focus to the new page heading.
  useEffect(() => {
    if (path !== '/') {
      document.documentElement.classList.remove('intro', 'intro-leaving');
      document.getElementById('page')?.removeAttribute('inert');
    }
    if (last.current === path) return;
    last.current = path;
    // Resolve right away: animation frames are paused while a view transition is waiting.
    arrived.current?.(); arrived.current = null;
    setTimeout(focusHeading, 0);
  }, [path, focusHeading]);

  const toggleHelp = useCallback(() => {
    const d = dialog.current;
    if (!d) return;
    if (d.open) d.close(); else { d.showModal(); d.querySelector<HTMLElement>('.close')?.focus(); }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if (e.key === 'Escape') {
        const btn = document.querySelector<HTMLElement>('.menu-btn');
        if (btn?.getAttribute('aria-expanded') === 'true') btn.focus();
        setMenu(false);
        document.documentElement.classList.remove('grid-on');
        return;
      }
      if (!keysOn || e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.isComposing || typing(e.target)) return;
      const inIntro = document.documentElement.classList.contains('intro');
      if (e.key === '?') { e.preventDefault(); if (inIntro) window.dispatchEvent(new Event('intro:leave')); toggleHelp(); return; }
      const k = e.key.toLowerCase();
      if (k === 'g') { document.documentElement.classList.toggle('grid-on'); return; }
      const hit = nav.find((n) => n.key === k);
      if (!hit) return;
      e.preventDefault();
      setPressed(k);
      setTimeout(() => setPressed(''), 220);
      if (inIntro) {
        if (k === 'h') { window.dispatchEvent(new Event('intro:leave')); return; }
        window.dispatchEvent(new Event('intro:finish'));
      }
      go(hit.href);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [keysOn, go, toggleHelp]);

  const click = (href: string) => (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(href);
  };

  const replay = (e: React.MouseEvent) => {
    if (path !== '/' || reducedMotion()) return click('/')(e);
    e.preventDefault();
    window.scrollTo(0, 0);
    document.documentElement.classList.add('intro');
    window.dispatchEvent(new Event('intro:replay'));
  };

  const active = (href: string) => (href === '/' ? path === '/' : path.startsWith(href));

  return (
    <GoContext.Provider value={go}>
      <div id="page">
        <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); focusHeading(); document.querySelector('main h1')?.scrollIntoView(); }}>Skip to content</a>
        <header className="top">
          <a className="brand" href="/" onClick={replay} data-cursor={path === '/' ? 'Replay' : undefined}>
            <Kinetic text={site.name.toUpperCase()} base={700} peak={900} radius={70} />
          </a>
          <button type="button" className="menu-btn" aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
          <nav id="nav" aria-label="Main" className={menu ? 'open' : ''}>
            <ul>
              {nav.map((n) => (
                <li key={n.key}>
                  <Link href={n.href} onClick={click(n.href)} aria-current={active(n.href) ? 'page' : undefined} aria-keyshortcuts={keysOn ? n.key.toUpperCase() : undefined}>
                    <kbd aria-hidden="true" className={pressed === n.key ? 'down' : ''}>{n.key.toUpperCase()}</kbd>
                    {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <button type="button" className="help-btn" onClick={toggleHelp} aria-haspopup="dialog" aria-label="Keyboard shortcuts and settings"><kbd>?</kbd></button>
              </li>
            </ul>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer className="foot">
          <Clock />
          <span>Last updated {site.updated}</span>
          <span className="keys-hint">{keysOn ? 'Press ? for shortcuts' : 'Shortcuts are off'}</span>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </footer>
      </div>

      <dialog ref={dialog} className="help" aria-labelledby="help-title" onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}>
        <div>
          <h2 id="help-title">Keyboard shortcuts</h2>
          <dl>
            {nav.map((n) => (<div key={n.key}><dt><kbd>{n.key.toUpperCase()}</kbd></dt><dd>{n.label}</dd></div>))}
            <div><dt><kbd>?</kbd></dt><dd>Open or close this panel</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Close</dd></div>
            <div><dt><kbd>G</kbd></dt><dd>Peek at the layout grid</dd></div>
          </dl>
          <label><input type="checkbox" checked={keysOn} onChange={(e) => { setKeysOn(e.target.checked); store.set('keys', e.target.checked ? 'on' : 'off'); }} /> Single-key shortcuts</label>
          <label><input type="checkbox" checked={cursorOn} onChange={(e) => { setCursorOn(e.target.checked); store.set('cursor', e.target.checked ? 'on' : 'off'); }} /> Custom cursor</label>
          <button type="button" className="close" onClick={() => dialog.current?.close()}>Close <kbd>Esc</kbd></button>
        </div>
      </dialog>

      {path === '/' && <Intro />}
      <Cursor enabled={cursorOn} path={path} />
      <div className="grid-overlay" aria-hidden="true"><i /><i /><i /></div>
      <p className="sr" aria-live="polite">{say}</p>
    </GoContext.Provider>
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
  return <span aria-hidden="true">{t}</span>;
}
