import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { choices, type ChoiceId } from '../../content/contact.ts';
import { site } from '../../content/site.ts';
import { useAwake } from '../../lib/awake.ts';
import { draft } from '../../lib/contact.ts';
import { ContactForm } from '../ContactForm.tsx';
import { Copy } from '../Copy.tsx';
import { SiteLink } from '../SiteLink.tsx';
import { Answer } from './Answer.tsx';

const [user, host] = site.email.split('@');

/** A question, a small form, and the other ways to reach JV. From the title to the button it fits in one window. */
export function Contact() {
  const [picked, setPicked] = useState<ChoiceId>();
  const [before] = useState(draft.kind);
  const wanted = useWanted();
  const choice = choices.find(({ id }) => id === (picked ?? wanted ?? before)) ?? choices[0];

  return (
    <section className="act contact" aria-labelledby="contact">
      <div className="contact-ask">
        <h2 id="contact" className="text-section" tabIndex={-1}>
          <span className="opens">
            What do you want to <span className="blue">build?</span>
          </span>
        </h2>
        <p>I’m open to freelance, remote and project work. A few words are enough.</p>
      </div>
      <div className="contact-send">
        <ContactForm choice={choice} onPick={setPicked} />
        <div className="ways">
          <h3 className="strong">Or write to me directly</h3>
          <p className="line-up">
            <span className="address">
              {/* In a narrow column the address breaks at its @, not in the middle of a word. */}
              <a className="link text-intro" href={`mailto:${site.email}`}>
                <span>
                  {user}
                  <wbr />@{host}
                </span>
              </a>
              <Copy text={site.email} />
            </span>
            <SiteLink className="link" to={site.linkedIn}>
              LinkedIn
            </SiteLink>
            <SiteLink className="link" to={site.gitHub}>
              GitHub
            </SiteLink>
            <SiteLink className="link" to={site.resume}>
              Résumé (PDF)
            </SiteLink>
          </p>
        </div>
      </div>
      <Answer choice={choice} />
    </section>
  );
}

/** A case study can open the form with a choice already picked: /?want=web-app#contact. It stays when the next link takes it out of the address. */
function useWanted() {
  const [address] = useSearchParams();
  const [kept, keep] = useState<string | null>(null);
  const now = useAwake() ? address.get('want') : null;
  if (now && now !== kept) keep(now);
  return now ?? kept;
}
