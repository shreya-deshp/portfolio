import type { Metadata } from 'next';
import { Resume } from '@/components/Pages';
export const metadata: Metadata = { title: 'Résumé' };
export default function Page() { return <Resume />; }
