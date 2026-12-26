'use client';
import Link from 'next/link';
import { asset } from '@/lib/asset';
import images from '@/lib/images.json';
import { cards, type Project } from '@/lib/projects';
import { useGo } from './nav';

export function Img({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  const [width, height] = (images as unknown as Record<string, [number, number]>)[name];
  return <img src={asset(`img/${name}.webp`)} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" />;
}

/** The colored strip that starts every card, so one project is never mistaken for the next. */
export function CardTop({ n, tag }: { n: number; tag: string }) {
  return <p className="card-top"><span>{String(n).padStart(2, '0')}</span><span>{tag}</span></p>;
}

/** `jump` gives the card the id the page list scrolls to; the home page leaves it off. */
export function ProjectCard({ p, n, eager, jump = true, wide }: { p: Project; n: number; eager?: boolean; jump?: boolean; wide?: boolean }) {
  const go = useGo();
  const href = `/work/${p.slug}/`;
  const card = cards[p.slug];
  const open = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(href, e.currentTarget.closest('article')?.querySelector<HTMLElement>('figure'));
  };
  return (
    <article className={`card linked${wide ? ' wide' : ''}`} id={jump ? `p-${p.slug}` : undefined} tabIndex={-1}>
      <CardTop n={n} tag={card.tag} />
      {/* The picture repeats the title link, so it stays out of the tab order. */}
      <Link href={href} onClick={open} data-cursor="View case →" tabIndex={-1} aria-hidden="true">
        <figure><Img name={p.cover} alt="" eager={eager} /></figure>
      </Link>
      <span className="sr">{p.coverAlt}</span>
      <h2><Link href={href} onClick={open}>{card.title}</Link></h2>
      <p>{card.line}</p>
    </article>
  );
}
