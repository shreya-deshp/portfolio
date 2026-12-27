import { Confetti } from './Confetti';

export type Phase = 'ready' | 'play' | 'over' | 'won';

/** The card over a game: how to play, try again, or congratulations. */
export function Overlay({ phase, title, how, crash, score, goal, onStart }: { phase: Phase; title: string; how: string; crash: string; score: number; goal: number; onStart: () => void }) {
  if (phase === 'play') return null;
  return (
    <div className="overlay">
      {phase === 'won' && <Confetti />}
      <div className="panel-card" role="status">
        <h3>{phase === 'ready' ? title : phase === 'over' ? crash : 'Congrats!!'}</h3>
        <p>{phase === 'ready' ? how : phase === 'over' ? `You got ${score} points.` : `You made it all ${goal} points.`}</p>
        <button type="button" className="play" onClick={onStart}>{phase === 'ready' ? 'Start' : phase === 'over' ? 'Retry' : 'Play again'}</button>
      </div>
    </div>
  );
}
