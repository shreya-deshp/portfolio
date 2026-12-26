'use client';
import { createContext, useContext } from 'react';

/** Route changes. `from` expands into the next page's hero image; `back` sends the route line the other way. */
export const GoContext = createContext<(href: string, from?: HTMLElement | null, back?: boolean) => void>(() => {});
export const useGo = () => useContext(GoContext);
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const store = {
  get(k: string, session = false) { try { return (session ? sessionStorage : localStorage).getItem(k); } catch { return null; } },
  set(k: string, v: string, session = false) { try { (session ? sessionStorage : localStorage).setItem(k, v); } catch { /* storage blocked */ } },
};
