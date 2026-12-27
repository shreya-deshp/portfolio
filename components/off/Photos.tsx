'use client';
import { useState } from 'react';
import { asset } from '@/lib/asset';
import images from '@/lib/images.json';

const shots: [keyof typeof images, string, string][] = [
  ['about-grass', 'Hi, that’s me', 'Shreya smiling, sitting on the grass on a sunny day'],
  ['about-mountain', 'Mountains, on canvas', 'A painting on an easel: snowy mountains, pine trees and two animals in a meadow'],
  ['about-latte', 'Coffee and tiny cakes', 'A latte, a purple iced drink and two small cakes on a wooden table'],
  ['about-crew', 'Crew days', 'A rowing crew out on the water'],
  ['about-gallery', 'Gallery day', 'Shreya in a gallery beside a large red painting'],
  ['about-regulars', 'The regulars, in paint', 'A painting of people sitting in chairs against an orange wall'],
  ['about-brunch', 'Iced drinks and very good toast', 'Two iced coffees, a bagel sandwich and toast with a poached egg'],
  ['about-friend', 'Good company', 'Shreya and a woman with white hair smiling together'],
  ['about-river', 'Blue sky on the river', 'A long rowing boat on a river under a clear blue sky'],
  ['about-poster', 'Me and my Tolerance poster', 'Shreya next to her yellow Tolerance poster, with faces drawn in contour lines'],
];

/** A stack of prints: click (or use the arrow keys) to send the top one to the back. */
export function Photos() {
  const [{ at, left }, setPile] = useState<{ at: number; left: number | null }>({ at: 0, left: null });
  const n = shots.length;
  const go = (step: 1 | -1) => setPile((p) => ({ at: (p.at + step + n) % n, left: step === 1 ? p.at : null }));
  const [, caption, alt] = shots[at];

  return (
    <div className="roll">
      <button
        type="button"
        className="pile"
        aria-label={`Photo ${at + 1} of ${n}: ${alt}. Show the next one`}
        onClick={() => go(1)}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          e.preventDefault();
          e.stopPropagation();
          go(e.key === 'ArrowRight' ? 1 : -1);
        }}
      >
        {shots.map(([name], i) => {
          const depth = (i - at + n) % n;
          // Only the prints near the top are loaded, plus the one on its way to the back.
          if (depth > 3 && i !== left) return null;
          const [width, height] = images[name];
          return <img key={name} src={asset(`img/${name}.webp`)} alt="" width={width} height={height} loading="lazy" decoding="async" data-depth={Math.min(depth, 3)} className={i === left ? 'tuck' : undefined} />;
        })}
      </button>
      <p className="caption" aria-live="polite"><span key={at}>{caption}</span> <small>{at + 1}/{n}</small>{left === null && at === 0 && <small>flip through →</small>}</p>
    </div>
  );
}
