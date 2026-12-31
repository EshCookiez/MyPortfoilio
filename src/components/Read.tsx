import { Fragment, type CSSProperties } from 'react';

/** Words you came to read. They darken, one after the other (motion.css).
    The role is for VoiceOver on an iPhone, which would stop at every word without it. */
export function Read({ text }: { text: string }) {
  const words = text.split(' ');
  return (
    <span className="read" role="text">
      {words.map((word, i) => (
        <Fragment key={i}>
          <span style={{ '--at': (i / words.length).toFixed(2) } as CSSProperties}>{word}</span>{' '}
        </Fragment>
      ))}
    </span>
  );
}
