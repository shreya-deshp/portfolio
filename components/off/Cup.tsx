/** The drinks, each with its own cup, color and extras. */
type Drink = {
  name: string;
  /** Outline of the inside of the cup, and where the liquid starts and ends. */
  shape: string; top: number; bottom: number; left: number; right: number;
  liquid: string; foam: string;
  kind: 'cortado' | 'lavender' | 'matcha' | 'pourover' | 'honey' | 'chai' | 'affogato';
};

export const drinks: Drink[] = [
  { kind: 'cortado', name: 'a cortado', shape: 'M62 92H138L129 190H71Z', top: 92, bottom: 190, left: 62, right: 138, liquid: '#a46a43', foam: '#e8d0b0' },
  { kind: 'lavender', name: 'an iced lavender latte', shape: 'M58 46H142L132 180Q131 190 121 190H79Q69 190 68 180Z', top: 46, bottom: 190, left: 58, right: 142, liquid: '#c4addf', foam: '#efe7f7' },
  { kind: 'matcha', name: 'a matcha latte', shape: 'M36 92H164C164 154 140 190 100 190S36 154 36 92Z', top: 92, bottom: 190, left: 36, right: 164, liquid: '#98b758', foam: '#dbe8b8' },
  { kind: 'pourover', name: 'a pour-over', shape: 'M70 52H130L110 112L150 172Q158 190 138 190H62Q42 190 50 172L90 112Z', top: 52, bottom: 190, left: 70, right: 130, liquid: '#4d2a17', foam: '#8a5a3b' },
  { kind: 'honey', name: 'a honey cinnamon latte', shape: 'M40 68H156V150Q156 190 116 190H80Q40 190 40 150Z', top: 68, bottom: 190, left: 40, right: 156, liquid: '#cf9140', foam: '#f4dfb4' },
  { kind: 'chai', name: 'a chai latte', shape: 'M58 64H142V178Q142 190 130 190H70Q58 190 58 178Z', top: 64, bottom: 190, left: 58, right: 142, liquid: '#b9805a', foam: '#ead3bd' },
  { kind: 'affogato', name: 'an affogato', shape: 'M44 82H156C156 122 132 146 100 146S44 122 44 82Z', top: 82, bottom: 146, left: 44, right: 156, liquid: '#3b2013', foam: '#7a4a2c' },
];

const INK = '#262625';

export function Cup({ drink, level, line, pouring, perfect }: { drink: Drink; level: number; line: number; pouring: boolean; perfect: boolean }) {
  const { kind, shape, top, bottom, left, right, liquid, foam } = drink;
  const Y = (percent: number) => bottom - (percent * (bottom - top)) / 100;
  const surface = Y(level);
  const clip = `cup-${kind}`;
  return (
    <svg className="mug" viewBox="0 0 200 220" aria-hidden="true" data-drink={kind} data-level={level} data-line={line} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <clipPath id={clip}><path d={shape} /></clipPath>
      {kind === 'lavender' && <path d="M116 14 98 178" stroke="#434cd2" strokeWidth="7" />}
      <g clipPath={`url(#${clip})`} stroke="none">
        <rect x="20" y={surface} width="160" height="200" fill={liquid} />
        {level > 0 && <rect x="20" y={surface} width="160" height="7" fill={foam} />}
        {perfect && kind === 'matcha' && <path className="latte" d={`M100 ${surface + 44}c-24-6-28-28-26-34 22-2 34 10 32 30M100 ${surface + 44}c0-16-6-24-16-30`} fill="#dbe8b8" />}
        {perfect && (kind === 'cortado' || kind === 'honey') && <path className="latte" d={`M100 ${surface + 38}c-26-16-22-30-10-30 6 0 9 5 10 9 1-4 4-9 10-9 12 0 16 14-10 30Z`} fill={foam} />}
      </g>
      {kind === 'lavender' && (
        <g fill="rgb(255 255 255 / .55)" strokeWidth="2.5">
          <rect x="74" y="92" width="26" height="26" rx="5" transform="rotate(14 87 105)" />
          <rect x="100" y="120" width="24" height="24" rx="5" transform="rotate(-18 112 132)" />
          <rect x="80" y="148" width="22" height="22" rx="5" transform="rotate(8 91 159)" />
        </g>
      )}
      {pouring && <rect x="88" y="0" width="9" height={Math.max(0, Y(Math.min(level, 100)))} fill={liquid} stroke="none" />}
      {level > 100 && <path d={`M${left + 2} ${top}c-9 6-8 26-10 46M${right - 2} ${top}c7 8 3 20 6 32`} stroke={liquid} strokeWidth="9" />}
      <path d={shape} />

      {kind === 'cortado' && <path d="M50 198h100" />}
      {kind === 'matcha' && <path d="M164 108h6a17 17 0 0 1 0 34h-17M58 198h84" />}
      {kind === 'pourover' && (
        <>
          <path d="M92 100h16l8 12-8 12H92l-8-12Z" fill="#c89a6e" strokeWidth="3" />
          <path d="M84 112h32" strokeWidth="3" />
        </>
      )}
      {kind === 'honey' && (
        <>
          <path d="M156 90h8a25 25 0 0 1 0 50h-8M52 200h92" />
          <path d="M150 196l34-14" stroke="#8a4b23" strokeWidth="9" />
        </>
      )}
      {kind === 'chai' && (
        <>
          <path d="M142 92h12q14 0 14 16v32q0 16-14 16h-12" />
          <path d="M70 78v92M84 78v92" stroke="#fff" strokeOpacity=".35" />
        </>
      )}
      {kind === 'affogato' && (
        <>
          <circle cx="100" cy="76" r="27" fill="#fbf0cf" />
          {level > 0 && <path d="M80 62q20-14 40 0c4 6-2 8-4 20s-9 8-10-2-6 4-10 4-4-12-9-10-10-4-7-12Z" fill={liquid} stroke="none" />}
          <path d="M100 146v44M70 198c8-10 52-10 60 0Z" />
        </>
      )}

      {perfect && kind === 'lavender' && (
        <g className="garnish" stroke="#6f8f3a" strokeWidth="3">
          <path d="M78 56 56 18" />
          {[[58, 22], [63, 29], [68, 36], [55, 14], [71, 43]].map(([x, y]) => <circle key={y} cx={x} cy={y} r="5" fill="#8e5bd0" stroke="none" />)}
        </g>
      )}
      {perfect && kind === 'chai' && <path className="garnish" d="M100 40l5 11 12-4-7 10 10 8-13 1 1 12-8-9-8 9 1-12-13-1 10-8-7-10 12 4Z" fill="#8a4b23" strokeWidth="2" />}

      <path d={`M${left - 14} ${Y(line)}H${right + 14}`} stroke="#f33a39" strokeWidth="3" strokeDasharray="8 7" />
      <path d={`M${left - 28} ${Y(line) - 7}l11 7-11 7Z`} fill="#f33a39" stroke="none" />
      {perfect && kind !== 'lavender' && kind !== 'chai' && <g className="steam"><path d="M72 40c-8-8 8-13 0-24" /><path d="M100 36c-8-8 8-13 0-24" /><path d="M128 40c-8-8 8-13 0-24" /></g>}
    </svg>
  );
}
