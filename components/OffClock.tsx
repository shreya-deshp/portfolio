'use client';
import { useEffect, useRef, useState } from 'react';
import { CoffeeMail } from './off/CoffeeMail';
import { Paint } from './off/Paint';
import { Pour } from './off/Pour';
import { River } from './off/River';
import { Runner } from './off/Runner';

const games = [
  { id: 'paint', tab: 'Paint', title: 'Paint + craft' },
  { id: 'bike', tab: 'Bike', title: 'Bike ride' },
  { id: 'row', tab: 'Row', title: 'Rowing' },
  { id: 'coffee', tab: 'Coffee', title: 'Coffee pour' },
] as const;
type Id = (typeof games)[number]['id'];

/** "Off the clock": one play window for the hobbies, switched from its top corner. */
export function OffClock() {
  const [game, setGame] = useState<Id>('paint');
  const [big, setBig] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const toggle = () => {
    if (!big) box.current?.requestFullscreen?.().catch(() => {});
    setBig(!big);
  };

  // Full screen uses the browser's own where there is one, and fills the window where there isn't (iPhone).
  useEffect(() => {
    if (!big) return;
    const root = document.documentElement;
    root.classList.add('arcade-open');
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setBig(false); };
    const onChange = () => { if (!document.fullscreenElement) setBig(false); };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      root.classList.remove('arcade-open');
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [big]);

  return (
    <section className="off" aria-labelledby="off-title">
      <h2 className="sub-head" id="off-title">Off the clock</h2>
      <p>I love arts and crafts. In my downtime, I paint, bike, row and try different coffee shops. Go on, try them:</p>
      <div ref={box} data-game={game} className={`arcade ${big ? 'big' : ''}`}>
        <div className="arcade-top">
          <h3>{games.find((g) => g.id === game)!.title}</h3>
          <div className="switch" role="group" aria-label="Choose an activity">
            {games.map((g) => (<button key={g.id} type="button" aria-pressed={game === g.id} onClick={() => setGame(g.id)}>{g.tab}</button>))}
          </div>
          <button type="button" className="expand" aria-label={big ? 'Exit full screen' : 'Full screen'} aria-pressed={big} onClick={toggle}>
            <svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2">
              <path d={big ? 'M6 1v5H1M10 1v5h5M6 15v-5H1M10 15v-5h5' : 'M1 6V1h5M10 1h5v5M15 10v5h-5M6 15H1v-5'} />
            </svg>
          </button>
        </div>
        <div className="stage">
          <div className="board art" hidden={game !== 'paint'}><Paint /></div>
          <div className="board" hidden={game !== 'bike'}><Runner active={game === 'bike'} /></div>
          <div className="board" hidden={game !== 'row'}><River active={game === 'row'} /></div>
          <div className="board" hidden={game !== 'coffee'}><Pour active={game === 'coffee'} /></div>
        </div>
      </div>
      <CoffeeMail />
    </section>
  );
}
