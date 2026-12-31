import { Stage } from '../components/acts/Stage.tsx';
import { CaseStudy } from '../components/CaseStudy.tsx';
import { Picture } from '../components/Picture.tsx';
import { homesPh } from '../content/homes-ph.ts';
import { pages } from '../content/pages.ts';
import { pageMeta } from '../lib/meta.ts';

export const meta = () => pageMeta(pages.homesPh);

export default function HomesPh() {
  return (
    <CaseStudy study={homesPh}>
      <section className="act section block split of-7-5 middle">
        <Stage act="api" alt="Two stone blocks, pulled apart, with three blue rods running between them" sizes="(max-width: 736px) 100vw, 780px" />
        <div className="stack">
          <h2 id="api" className="text-heading">
            <span className="opens">One set of rules, two places</span>
          </h2>
          <p className="text-intro">
            The website is one block. The phone app is the other. The API is the blue part between them. A request from the app runs the website’s own
            code, so both show the same listings and follow the same rules.
          </p>
        </div>
      </section>

      <section className="section block inset">
        <div className="stack">
          <h2 id="builder" className="text-heading">
            <span className="opens">The website builder</span>
          </h2>
          <p className="text-intro narrow">
            Sections on the left, the live page in the middle, settings on the right. An office picks a template, its colors and its fonts, and
            publishes when it is ready.
          </p>
          <p className="quiet narrow">
            By 31&nbsp;December 2026, 21 agents had started their own page and 5 were live. The office website builder is ready to use.
          </p>
          <figure className="screen">
            <div className="shot">
              <Picture
                name="shot-website-builder"
                alt="The website builder: a list of sections on the left, the office’s page in the middle, and its template, colors and fonts on the right"
                sizes="(max-width: 736px) 100vw, 1280px"
              />
            </div>
            <figcaption className="quiet">The real builder, with a made-up office.</figcaption>
          </figure>
        </div>
      </section>
    </CaseStudy>
  );
}
