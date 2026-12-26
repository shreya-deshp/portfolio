'use client';
import Link from 'next/link';
import { asset } from '@/lib/asset';
import images from '@/lib/images.json';
import type { Project } from '@/lib/projects';
import { useGo } from './nav';

export function Img({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  const [width, height] = (images as unknown as Record<string, [number, number]>)[name];
  return <img src={asset(`img/${name}.webp`)} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

export function ProjectCard({ p, n, eager }: { p: Project; n: number; eager?: boolean }) {
  const go = useGo();
  const href = `/work/${p.slug}/`;
  const open = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(href, e.currentTarget.closest('article')?.querySelector<HTMLElement>('figure'));
  };
  return (
    <article className="entry" id={`p-${p.slug}`} tabIndex={-1}>
      {/* The picture repeats the title link, so it stays out of the tab order. */}
      <Link href={href} onClick={open} data-cursor="View case →" tabIndex={-1} aria-hidden="true">
        <figure><Img name={p.cover} alt="" eager={eager} /></figure>
      </Link>
      <span className="sr">{p.coverAlt}</span>
      <div className="entry-text">
        <h2><Link href={href} onClick={open}>{n}. {p.name}</Link></h2>
        <p>{p.home}</p>
      </div>
    </article>
  );
}
