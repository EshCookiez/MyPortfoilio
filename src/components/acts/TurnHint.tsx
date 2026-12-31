import { Arrow } from '../Arrow.tsx';
import { acts, type ActName } from './acts.ts';

/**
 * Says that an object can be turned. It is a button for everyone who doesn't drag: a press sends the object around once, and the
 * arrow keys turn it bit by bit (lib/turntable.ts). Once someone has turned one, the hints are gone, except for the keyboard.
 */
export function TurnHint({ act }: { act: ActName }) {
  return (
    <button type="button" className="turn-hint text-label">
      <Arrow size="short" />
      <span>
        Drag to turn <span className="unseen">{acts[act].what}</span>
      </span>
      <Arrow size="short" />
    </button>
  );
}
