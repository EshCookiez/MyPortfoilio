import { CaseStudy } from '../components/CaseStudy.tsx';
import { Phones } from '../components/Phones.tsx';
import { SquatCounter } from '../components/SquatCounter.tsx';
import { fitQuest, redesignScreens } from '../content/fitquest.ts';
import { pages } from '../content/pages.ts';
import { pageMeta } from '../lib/meta.ts';

export const meta = () => pageMeta(pages.fitQuest);

export default function FitQuest() {
  return (
    <CaseStudy study={fitQuest}>
      <section className="section block split of-5-7 middle" aria-labelledby="count">
        <div className="stack">
          <h2 id="count" className="text-heading">
            <span className="opens">How it counts a squat</span>
          </h2>
          <p className="text-intro">The camera finds the hip, the knee and the ankle. The angle at the knee decides the rest.</p>
          <ul className="list terms rule-list">
            <li>
              <strong>Under 100°</strong>
              <span className="quiet">You are down.</span>
            </li>
            <li>
              <strong>Over 140°</strong>
              <span className="quiet">You are up again.</span>
            </li>
            <li>
              <strong>0.7 to 3 seconds</strong>
              <span className="quiet">Faster or slower doesn’t count.</span>
            </li>
          </ul>
        </div>
        <div>
          <SquatCounter />
        </div>
      </section>

      <section className="section block inset">
        <div className="apart-row">
          <h2 className="text-heading">
            <span className="opens">The 2026 redesign</span>
          </h2>
          <p className="quiet aside">These are design renders, not photos of the running app.</p>
        </div>
        <Phones screens={redesignScreens} />
      </section>
    </CaseStudy>
  );
}
