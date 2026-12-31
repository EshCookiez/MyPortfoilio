import { pages } from '../../content/pages.ts';
import { featured } from '../../content/projects.ts';
import type { Featured } from '../../content/types.ts';
import { fetchTopOfCase } from '../../lib/pictures.ts';
import { Arrow } from '../Arrow.tsx';
import { Grows } from '../Grows.tsx';
import { Scene } from '../Scene.tsx';
import { SiteLink } from '../SiteLink.tsx';
import { SectionHead } from './SectionHead.tsx';

export function SelectedWork() {
  return (
    <section className="section" aria-labelledby="work">
      <SectionHead id="work" title="Selected work" count={featured.length}>
        All of these were made with other people. Each one says what the team built and what I built.
      </SectionHead>
      <div className="projects">
        {featured.map((project, i) => (
          <ProjectCard key={project.id} project={project} number={i + 1} />
        ))}
      </div>
      <div className="also inset apart-row">
        <p className="quiet">Also: WanderWays, SKyber and Blockchain Notes.</p>
        <SiteLink className="bracket" to={pages.work.path}>
          All work <Arrow />
        </SiteLink>
      </div>
    </section>
  );
}

/** Says what the team built and what JV built, before anything else. */
function ProjectCard({ project, number }: { project: Featured; number: number }) {
  const { id, name, what, line, shot, team, myPart, builtWith, visit, code, to } = project;
  const fetchAhead = () => fetchTopOfCase(id);
  const caseStudy = { to, onPointerEnter: fetchAhead, onFocus: fetchAhead };
  const isWide = number % 4 < 2; // cards 1, 4, 5 and 8 take seven columns, the others five
  return (
    <article className="project">
      <div className="project-top">
        <span className="text-label">{String(number).padStart(2, '0')}</span>
        <h3 className="text-heading">
          <SiteLink {...caseStudy}>{name}</SiteLink>
        </h3>
        <p className="text-label">{what}</p>
        <p className="text-intro">{line}</p>
      </div>
      {/* The same way in as the title, so the keyboard and screen readers skip it. */}
      <Grows name={`card-${id}`}>
        <SiteLink className="shot moves" {...caseStudy} tabIndex={-1} aria-hidden="true">
          <Scene
            id={id}
            alt={shot.alt}
            focus={shot.focus}
            sizes={`(max-width: 736px) 100vw, (max-width: 1120px) 93vw, ${isWide ? 777 : 672}px`}
          />
        </SiteLink>
      </Grows>
      <div className="who">
        <div>
          <span className="mark text-label">Team</span>
          <p className="quiet">{team}</p>
        </div>
        <div>
          <span className="mark mine text-label">My part</span>
          <p>{myPart}</p>
        </div>
      </div>
      <div className="project-end">
        <p className="text-label">{builtWith.join(' / ')}</p>
        <SiteLink className="go inline" {...caseStudy} aria-label={`Read the case study: ${name}`}>
          Read the case study <Arrow />
        </SiteLink>
        {visit && (
          <SiteLink className="button small" to={`https://${visit}`}>
            Visit {visit} <Arrow size="out" />
          </SiteLink>
        )}
        {code && (
          <SiteLink className="link" to={code}>
            Code on GitHub<span className="unseen">: {name}</span>
          </SiteLink>
        )}
      </div>
    </article>
  );
}
