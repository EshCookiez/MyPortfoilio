import { useEffectEvent, useLayoutEffect, useState } from 'react';
import { useAwake } from '../lib/awake.ts';

type Props<Id extends string> = {
  name: string;
  options: readonly { id: Id; label: string }[];
  picked: Id;
  onPick: (id: Id) => void;
  /** The id of the heading that names the group. Not needed inside a fieldset with a legend. */
  labelledBy?: string;
};

/** Pick one of a few, all visible at once. Real radio buttons, so the arrow keys work. */
export function Choices<Id extends string>({ name, options, picked, onPick, labelledBy }: Props<Id>) {
  // Someone may have picked before the scripts were ready. This looks at the page before React does: in Safari, React first
  // sets it back to what it knows. And it puts that right before the browser draws, so nobody sees it.
  const isAwake = useAwake();
  const [early] = useState(() => (isAwake || typeof document === 'undefined' ? undefined : pickedOnPage(name)));
  const catchUp = useEffectEvent(() => {
    const option = options.find(({ id }) => id === early);
    if (option && option.id !== picked) onPick(option.id);
  });
  useLayoutEffect(() => catchUp(), []);

  return (
    <div className="choices" role={labelledBy ? 'radiogroup' : undefined} aria-labelledby={labelledBy}>
      {options.map(({ id, label }) => (
        <label key={id} className="choice">
          <input type="radio" name={name} value={id} checked={id === picked} onChange={() => onPick(id)} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}

function pickedOnPage(name: string) {
  return document.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
}
