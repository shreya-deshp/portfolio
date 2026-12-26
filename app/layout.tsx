import '@fontsource-variable/chivo-mono';
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Shell } from '@/components/Shell';

export const metadata: Metadata = {
  title: { default: 'Shreya Deshpande · Graphic and UX design', template: '%s · Shreya Deshpande' },
  description: 'Portfolio of Shreya Deshpande, a graphic design, HCI and advertising student at Virginia Tech.',
};
export const viewport: Viewport = { themeColor: '#fffff8' };

// Runs before first paint so the opening screen never flashes in or out.
const boot = `try{if(location.pathname==='/'&&!sessionStorage.getItem('introSeen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro')}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: boot }} /></head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
