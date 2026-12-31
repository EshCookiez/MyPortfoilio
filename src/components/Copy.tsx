import { useState } from 'react';
import { useAwake } from '../lib/awake.ts';

/** How long it says that it worked, in milliseconds. */
const SAY = 2500;

/**
 * Copies a line of text, where the browser lets a page do that. Until the scripts run, only its place is there: on a phone it has
 * a line of its own, and everything below would move when it came.
 */
export function Copy({ text }: { text: string }) {
  const [isCopied, setCopied] = useState(false);
  const isAwake = useAwake();
  if (isAwake && !('clipboard' in navigator)) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return; // not allowed here, so it doesn't say that it worked
    }
    setCopied(true);
    setTimeout(() => setCopied(false), SAY);
  };

  return (
    <>
      <button type="button" className={isAwake ? 'copy' : 'copy waits'} onClick={() => void copy()}>
        {isCopied ? 'Copied' : 'Copy'} <span className="unseen">{text}</span>
      </button>
      <span className="unseen" role="status">
        {isCopied && 'Copied'}
      </span>
    </>
  );
}
