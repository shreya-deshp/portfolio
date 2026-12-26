import type { Metadata } from 'next';
import { About } from '@/components/Pages';
export const metadata: Metadata = { title: 'About' };
export default function Page() { return <About />; }
