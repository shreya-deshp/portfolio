import type { Metadata } from 'next';
import { Playground } from '@/components/Pages';
export const metadata: Metadata = { title: 'Playground' };
export default function Page() { return <Playground />; }
