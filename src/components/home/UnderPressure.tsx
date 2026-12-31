import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { underPressure as game } from '../../content/home.ts';
import { Arrow } from '../Arrow.tsx';
import { LabShot, LabText } from './Lab.tsx';

/**
 * The game that runs on the page. Its files load only after Play, and it never takes the keyboard before that.
 * While it runs it stands in the place of its picture, as wide as the page allows.
 */
export function UnderPressure() {
  const [isPlaying, setPlaying] = useState(false);
  const playButton = useRef<HTMLButtonElement>(null);
  const stopButton = useRef<HTMLButtonElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);

  function play() {
    flushSync(() => setPlaying(true));
    stopButton.current?.focus({ preventScroll: true });
    stopButton.current?.scrollIntoView({ block: 'start' });
  }

  function stop() {
    flushSync(() => setPlaying(false));
    playButton.current?.focus();
  }

  function handOver() {
    const window = frame.current?.contentWindow;
    if (!window) return;
    window.focus();
    // Before the game sees the key: there, Escape is a second way to pause.
    window.addEventListener('keydown', (event) => event.key === 'Escape' && stop(), true);
  }

  return (
    <article className="lab-item" data-playing={isPlaying || undefined}>
      {isPlaying ? (
        <div className="game">
          <div className="game-bar">
            <button ref={stopButton} className="button" type="button" onClick={stop}>
              Stop the game
            </button>
            <span className="quiet">or press Escape</span>
          </div>
          <iframe ref={frame} title={game.name} src={game.play} onLoad={handOver} />
        </div>
      ) : (
        <LabShot shot={game.shot} width={777} />
      )}
      <LabText {...game}>
        {__GAME_IS_HERE__ && !isPlaying && (
          <button ref={playButton} className="button with-keys" type="button" onClick={play}>
            Play it here <Arrow />
          </button>
        )}
        <a className="link" href={game.code}>
          Code on GitHub
        </a>
        {__GAME_IS_HERE__ && (
          <>
            <span className="note-line with-keys">Move with WASD or the arrow keys. Hold Space to fire.</span>
            <span className="note-line without-keys">It needs a keyboard, so play it on a computer.</span>
          </>
        )}
      </LabText>
    </article>
  );
}
