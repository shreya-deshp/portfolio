import '@fontsource-variable/geist-mono';
import '../app/globals.css';
import { createRoot } from 'react-dom/client';
import NotFound from '../app/not-found';
import { CaseStudy } from '../components/CaseStudy';
import { About, Contact, Home, Playground, Resume, Work } from '../components/Pages';
import { Shell } from '../components/Shell';
import { projects } from '../lib/projects';
import { initial, usePathname } from './shims/router';

const pages: Record<string, () => React.ReactNode> = { '/': Home, '/work/': Work, '/playground/': Playground, '/about/': About, '/resume/': Resume, '/contact/': Contact };

function App() {
  const path = usePathname();
  const p = projects.find((x) => path === `/work/${x.slug}/`);
  const Page = pages[path] ?? NotFound;
  return <Shell>{p ? <CaseStudy key={p.slug} project={p} /> : <Page />}</Shell>;
}

try {
  if (initial() === '/' && !sessionStorage.getItem('introSeen') && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('intro');
} catch { document.documentElement.classList.add('intro'); }
createRoot(document.getElementById('root')!).render(<App />);
