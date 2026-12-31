import { useEffect, useRef } from 'react';
import type { choices, ChoiceId } from '../../content/contact.ts';
import type { Blueprint } from '../acts/blueprint.ts';
import { TurnHint } from '../acts/TurnHint.tsx';
import { useAct } from '../acts/useAct.ts';
import { Picture } from '../Picture.tsx';

/**
 * Answers the choice in the contact form. A laptop opens, and what you want to build is on its screen, as a drawing.
 * Where it can't be drawn or shouldn't move, there is a picture for each choice.
 */
export function Answer({ choice: { id, picture } }: { choice: (typeof choices)[number] }) {
  const drawing = useRef<Blueprint>(null);
  const shown = useRef<ChoiceId>(id);
  const stage = useAct('laptop', async () => {
    const { Blueprint } = await import('../acts/blueprint.ts');
    return (drawing.current = new Blueprint(shown.current));
  });

  useEffect(() => {
    if (shown.current === id) return;
    shown.current = id;
    drawing.current?.show(id);
  }, [id]);

  return (
    <div className="stage answer" ref={stage}>
      <Picture key={id} className={picture === 'portrait' ? 'me' : undefined} name={picture} alt="" sizes="470px" />
      <TurnHint act="laptop" />
    </div>
  );
}
