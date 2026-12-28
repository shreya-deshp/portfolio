'use client';
import { useCallback, useEffect, useRef } from 'react';
import { nav, site } from '@/lib/site';
import { Kinetic } from './Kinetic';
import { Mark } from './Mark';
import { reducedMotion, store, useGo } from './nav';

const root = () => document.documentElement;

/**
 * Opening screen. Visible only while <html> has the "intro" class. On leaving, each letter of the
 * name travels to its place in the header.
 */
export function Intro() {
  const box = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const go = useGo();

  const finish = useCallback(() => {
    root().classList.remove('intro', 'intro-leaving');
    leaving.current = false;
    const heading = box.current?.contains(document.activeElement) ? document.querySelector<HTMLElement>('main h1') : null;
    box.current?.querySelectorAll<HTMLElement>('[data-l], .intro-mark').forEach((l) => l.getAnimations().forEach((a) => a.cancel()));
    document.getElementById('page')?.removeAttribute('inert');
    heading?.focus({ preventScroll: true });
    store.set('introSeen', '1', true);
  }, []);

  const leave = useCallback(() => {
    if (leaving.current || !root().classList.contains('intro')) return;
    leaving.current = true;
    const from = [...(box.current?.querySelectorAll<HTMLElement>('[data-l]') ?? [])];
    const to = [...document.querySelectorAll<HTMLElement>('.brand [data-l]')];
    window.scrollTo(0, 0);
    if (reducedMotion() || !from.length || !to.length) return finish();
    root().classList.add('intro-leaving');
    // The intro breaks the name over two lines, so skip the header's space when pairing letters.
    const targets = to.filter((t) => t.textContent !== ' ');
    const runs = from.map((letter, i) => {
      const a = letter.getBoundingClientRect();
      const b = targets[i]?.getBoundingClientRect();
      if (!b) return null;
      // Both letters share a font and line height, so one scale fits them; weight eases to the header's.
      const end = getComputedStyle(targets[i]);
      const scale = parseFloat(end.fontSize) / parseFloat(getComputedStyle(letter).fontSize);
      return letter.animate(
        [{ transform: 'none' }, { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${scale})`, fontWeight: end.fontWeight, color: end.color }],
        { duration: 720, delay: i * 14, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' },
      );
    });
    // The logo travels with the name, turning from black to the header's color.
    const big = box.current?.querySelector('.intro-mark');
    const small = document.querySelector('.brand .mark');
    if (big && small) {
      const a = big.getBoundingClientRect();
      const b = small.getBoundingClientRect();
      runs.push(big.animate(
        [{ transform: 'none' }, { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${b.width / a.width})`, color: getComputedStyle(small).color }],
        { duration: 720, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' },
      ));
    }
    Promise.all(runs.map((r) => r?.finished)).then(finish, finish);
  }, [finish]);

  useEffect(() => {
    const check = () => {
      if (!root().classList.contains('intro')) return;
      document.getElementById('page')?.setAttribute('inert', '');
      box.current?.querySelector<HTMLElement>('.enter')?.focus({ preventScroll: true });
    };
    check();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') leave(); };
    const wheel = () => leave();
    window.addEventListener('intro:replay', check);
    window.addEventListener('intro:leave', leave);
    window.addEventListener('intro:finish', finish);
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', wheel, { passive: true });
    window.addEventListener('touchmove', wheel, { passive: true });
    return () => {
      window.removeEventListener('intro:replay', check);
      window.removeEventListener('intro:leave', leave);
      window.removeEventListener('intro:finish', finish);
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchmove', wheel);
    };
  }, [leave, finish]);

  const [first, last] = site.name.toUpperCase().split(' ');
  return (
    <div ref={box} className="intro-screen" role="dialog" aria-modal="true" aria-label="Introduction" onClick={(e) => { if (!(e.target as Element).closest('a, button')) leave(); }}>
      <div className="intro-bg" />
      <p className="intro-name">
        <span className="intro-first">
          <Mark className="intro-mark" />
          <Kinetic text={first} base={300} peak={900} radius={220} />
        </span>
        <Kinetic text={last} base={300} peak={900} radius={220} />
      </p>
      <div className="intro-fade intro-route" aria-hidden="true"><span /><i /></div>
      <p className="intro-fade intro-line">
        <span>Graphic design + HCI + advertising at Virginia Tech.</span>{' '}
        <span>I design things that help people feel sure of where they are.</span>
      </p>
      <div className="intro-fade intro-actions">
        <button type="button" className="enter" onClick={leave}>Enter <kbd>↵</kbd></button>
        <ul aria-label="Go straight to">
          {nav.slice(1).map((n) => (
            <li key={n.key}>
              <a href={n.href} onClick={(e) => { e.preventDefault(); finish(); go(n.href); }}><kbd aria-hidden="true">{n.key.toUpperCase()}</kbd>{n.label}</a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
