import { CaseStudy } from '../components/CaseStudy.tsx';
import { Phones } from '../components/Phones.tsx';
import { appScreens, homesPhMobile } from '../content/homes-ph-mobile.ts';
import { pages } from '../content/pages.ts';
import { pageMeta } from '../lib/meta.ts';

export const meta = () => pageMeta(pages.homesPhMobile);

export default function HomesPhMobile() {
  return (
    <CaseStudy study={homesPhMobile}>
      <section className="section block inset">
        <div className="apart-row">
          <h2 className="text-heading">
            <span className="opens">Inside the app</span>
          </h2>
          <p className="quiet aside">Real screens from the app. Agents’ photos are blurred.</p>
        </div>
        <Phones screens={appScreens} />
      </section>
    </CaseStudy>
  );
}
