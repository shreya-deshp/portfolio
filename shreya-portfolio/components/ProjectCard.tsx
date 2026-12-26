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
  return (
    <article className="card" id={`p-${p.slug}`}>
      <Link
        href={href}
        data-cursor="View case →"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
          e.preventDefault();
          go(href, e.currentTarget.querySelector<HTMLElement>('figure'));
        }}
      >
        <figure><Img name={p.cover} alt={p.coverAlt} eager={eager} /></figure>
        <div className="card-text">
          <h2><span>{n}.</span> {p.title}</h2>
          <div>
            <p>{p.blurb}</p>
            <p className="tags">{p.category}{p.when && ` · ${p.when}`}</p>
          </div>
        </div>
      </Link>
    </article>
  );
}
