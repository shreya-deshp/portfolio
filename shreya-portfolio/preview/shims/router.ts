import { useSyncExternalStore } from 'react';

const read = () => { try { const h = location.hash; return h.startsWith('#/') ? h.slice(1) : '/'; } catch { return '/'; } };
let route = read();
const subs = new Set<() => void>();
const set = (r: string) => { if (r === route) return; route = r; subs.forEach((f) => f()); };
const push = (href: string) => {
  set(href);
  try { history.pushState(null, '', href === '/' ? location.pathname + location.search : `#${href}`); } catch { /* sandboxed */ }
  window.scrollTo(0, 0);
};
window.addEventListener('popstate', () => set(read()));
window.addEventListener('hashchange', () => set(read()));
export const usePathname = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => route);
export const useRouter = () => ({ push });
export const initial = () => route;
