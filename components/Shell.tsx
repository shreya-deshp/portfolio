'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { playground, projects } from '@/lib/projects';
import { nav, site } from '@/lib/site';
import { Cursor } from './Cursor';
import { ShellContext, type ShellState } from './Frame';
import { Intro } from './Intro';
import { GoContext, reducedMotion, store } from './nav';

const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
// Top-to-bottom order of the site, so the route knows whether you're moving forward or back.
const order = ['/', '/work/', ...projects.map((p) => `/work/${p.slug}/`), '/playground/', ...playground.map((p) => `/playground/${p.slug}/`), '/about/', '/resume/', '/contact/'];

/** A dashed route crosses the screen and the next page follows it. */
function drawRoute(back: boolean) {
  const root = document.documentElement;
  const timing = { duration: 850, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' as const };
  root.animate(
    { clipPath: back ? ['inset(0 0 0 100%)', 'inset(0 0 0 0)'] : ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] },
    { ...timing, pseudoElement: '::view-transition-new(root)' },
  );
  root.animate(
    { translate: back ? ['100vw 0', '0 0'] : ['-100vw 0', '0 0'] },
    { ...timing, pseudoElement: '::view-transition-group(route)' },
  );
}

const typing = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName)
    || (t instanceof HTMLInputElement && !['checkbox', 'radio', 'button', 'submit'].includes(t.type)));

export function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = norm(usePathname() || '/');
  const dialog = useRef<HTMLDialogElement>(null);
  const arrived = useRef<(() => void) | null>(null);
  const last = useRef(path);
  const running = useRef<object | null>(null);
  const [keysOn, setKeysOn] = useState(true);
  const [cursorOn, setCursorOn] = useState(true);
  const [pressed, setPressed] = useState('');
  const [menu, setMenu] = useState(false);
  const [say, setSay] = useState('');
  const [canBack, setCanBack] = useState(false);
  const step = useRef(0);

  // Number each history entry, so Back knows whether the page before this one is part of the site.
  useEffect(() => {
    let n = window.history.state?.sd;
    if (typeof n !== 'number') {
      n = last.current === path ? 0 : step.current + 1;
      window.history.replaceState({ ...window.history.state, sd: n }, '');
    }
    step.current = n;
    setCanBack(n > 0);
  }, [path]);

  useEffect(() => {
    setKeysOn(store.get('keys') !== 'off');
    setCursorOn(store.get('cursor') !== 'off');
  }, []);

  const focusHeading = useCallback(() => {
    const h = document.querySelector<HTMLElement>('main h1');
    h?.focus({ preventScroll: true });
    setSay(h?.textContent ?? '');
  }, []);

  /** Change the page with the transition: the route line, or the picture growing when `from` is given. */
  const travel = useCallback((change: () => void, goingBack: boolean, from?: HTMLElement | null) => {
    type Transition = { ready: Promise<void>; finished: Promise<void> };
    const doc = document as Document & { startViewTransition?: (cb: () => Promise<void>) => Transition };
    if (!doc.startViewTransition || reducedMotion()) return change();
    const root = document.documentElement;
    // A project picture keeps growing into the case study; every other change follows the route.
    const route = !from;
    root.classList.toggle('routing', route);
    root.classList.toggle('routing-back', route && goingBack);
    if (from) from.style.viewTransitionName = 'hero';
    const vt = doc.startViewTransition(() => new Promise<void>((resolve) => {
      arrived.current = resolve;
      change();
      setTimeout(resolve, 1500);
    }));
    running.current = vt;
    if (route) vt.ready.then(() => drawRoute(goingBack)).catch(() => {});
    vt.finished.finally(() => {
      if (from) from.style.viewTransitionName = '';
      // A newer change may already be under way.
      if (running.current === vt) root.classList.remove('routing', 'routing-back');
    });
  }, []);

  const go = useCallback((href: string, from?: HTMLElement | null, back?: boolean) => {
    setMenu(false);
    if (dialog.current?.open) dialog.current.close();
    if (norm(href) === path) {
      window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' });
      focusHeading();
      return;
    }
    travel(() => router.push(href), back ?? order.indexOf(norm(href)) < order.indexOf(path), from);
  }, [path, router, focusHeading, travel]);

  // To the page you came from. Arriving straight from outside, go up one level instead.
  const goBack = useCallback(() => {
    if (step.current === 0) return go(path.startsWith('/work/') && path !== '/work/' ? '/work/' : path.startsWith('/playground/') && path !== '/playground/' ? '/playground/' : '/', null, true);
    setMenu(false);
    travel(() => window.history.back(), true);
  }, [path, go, travel]);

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

  // The name goes home, and on the home page replays the opening screen.
  const home = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (path !== '/' || reducedMotion()) return go('/');
    window.scrollTo(0, 0);
    setMenu(false);
    document.documentElement.classList.add('intro');
    window.dispatchEvent(new Event('intro:replay'));
  };

  const shell: ShellState = { path, keysOn, pressed, menu, toggleMenu: () => setMenu((m) => !m), toggleHelp, home, goBack, canBack: canBack || path !== '/' };

  return (
    <GoContext.Provider value={go}>
      <ShellContext.Provider value={shell}>
        <div id="page">
          <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); focusHeading(); document.querySelector('main h1')?.scrollIntoView(); }}>Skip to content</a>
          {children}
        </div>
      </ShellContext.Provider>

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
      <div className="route-line" aria-hidden="true"><i /></div>
      <Cursor enabled={cursorOn} path={path} />
      <div className="grid-overlay" aria-hidden="true"><i /><i /><i /></div>
      <p className="sr" aria-live="polite">{say}</p>
    </GoContext.Provider>
  );
}
