import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudy } from '@/components/CaseStudy';
import { playground } from '@/lib/projects';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => playground.map((p) => ({ slug: p.slug }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = playground.find((x) => x.slug === slug);
  return { title: p?.short, description: p?.blurb };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = playground.find((x) => x.slug === slug);
  if (!p) notFound();
  return <CaseStudy key={p.slug} project={p} />;
}
