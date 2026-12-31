import type { ChoiceId } from '../content/contact.ts';
import { Arrow } from './Arrow.tsx';
import { SiteLink } from './SiteLink.tsx';

/** Ends a page with one question that leads to the contact form. want is the choice that is already picked there. */
export function NextStep({ question, want }: { question: string; want?: ChoiceId }) {
  return (
    <div className="section step inset apart-row">
      <h2 className="text-heading">
        <span className="opens">{question}</span>
      </h2>
      <SiteLink className="bracket" to={want ? `/?want=${want}#contact` : '/#contact'}>
        Tell me about it <Arrow />
      </SiteLink>
    </div>
  );
}
