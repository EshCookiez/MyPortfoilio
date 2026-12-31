import { Arrow } from '../components/Arrow.tsx';
import { Grows } from '../components/Grows.tsx';
import { NextStep } from '../components/NextStep.tsx';
import { Picture } from '../components/Picture.tsx';
import { SiteLink } from '../components/SiteLink.tsx';
import { pages } from '../content/pages.ts';
import { allWork, featured } from '../content/projects.ts';
import type { Project } from '../content/types.ts';
import { pageMeta } from '../lib/meta.ts';
import { fetchTopOfCase } from '../lib/pictures.ts';

export const meta = () => pageMeta(pages.work);

const filters = [
  { id: 'all', label: 'Everything' },
  { id: 'web', label: 'Web' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'games', label: 'Games' },
];

export default function Work() {
  return (
    <div className="frame all-work">
      <div className="head page-head split of-7-5">
        <h1 id="all" className="text-display">
          All work<span className="count text-label">( {allWork.length} )</span>
        </h1>
        <p className="text-intro">Company work, student projects and games. Each line says what I did on it.</p>
      </div>
      {/* work.css hides the rows that don't match, so this works without any script. */}
      <div className="filters inset">
        <div className="choices" role="radiogroup" aria-labelledby="all">
          {filters.map(({ id, label }) => (
            <label key={id} className="choice">
              <input type="radio" name="kind" value={id} defaultChecked={id === 'all'} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </div>
      <ul>
        {allWork.map((project) => (
          <li key={project.id} id={project.id} data-kind={project.kind}>
            <Row project={project} />
          </li>
        ))}
      </ul>
      <NextStep question="Want something like these?" />
    </div>
  );
}

/** One line per project. The whole line is the link, if there is something public to show. */
function Row({ project: { id, name, what, mine, when, to, thumb, whole } }: { project: Project }) {
  const caseStudy = featured.find((one) => one.id === id);
  const fetchAhead = caseStudy && (() => fetchTopOfCase(caseStudy.id));
  const cells = (
    <>
      <span className="thumb">
        <Grows name={`row-${id}`}>
          <span>
            <Picture className={whole ? 'whole' : undefined} name={thumb} alt="" sizes="(max-width: 860px) 125px, 208px" />
          </span>
        </Grows>
      </span>
      <span>
        <span className="text-heading">{name}</span>
        <span className="text-label quiet">{what}</span>
      </span>
      <span className="quiet">{mine}</span>
      <span className="when text-label">
        {when}
        {to && <Arrow size="short" />}
        {to && <span className="unseen">, {caseStudy ? 'case study' : 'code on GitHub'}</span>}
      </span>
    </>
  );
  return to ? (
    <SiteLink className="work-row" to={to} onPointerEnter={fetchAhead} onFocus={fetchAhead}>
      {cells}
    </SiteLink>
  ) : (
    <div className="work-row">{cells}</div>
  );
}
