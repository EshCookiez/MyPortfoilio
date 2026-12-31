import type { ReactNode } from 'react';
import { featured } from '../content/projects.ts';
import type { CaseStudy as Study, Featured } from '../content/types.ts';
import { Arrow } from './Arrow.tsx';
import { Grows } from './Grows.tsx';
import { NextStep } from './NextStep.tsx';
import { Read } from './Read.tsx';
import { Scene } from './Scene.tsx';
import { SeeIt } from './SeeIt.tsx';
import { SiteLink } from './SiteLink.tsx';

/**
 * The shape all four case studies share. The children are the parts only this project has;
 * they stand between "Who did what" and "What was hard".
 */
export function CaseStudy({ study, children }: { study: Study; children?: ReactNode }) {
  const { name, number, lead, facts, shot, problem, team, mine, hard, result, next, want } = study;
  const project = featured[number - 1] as Featured;
  const { id } = project;
  const following = featured[number % featured.length] as Featured;

  return (
    <div className="frame">
      <div className="case-top">
        <p className="text-label quiet">
          Case study {two(number)} / {two(featured.length)}
        </p>
        <h1 className="text-display">{name}</h1>
        <p className="text-lead">{lead}</p>
        <SeeIt project={project} />
      </div>

      <dl className="cells of-4">
        <Fact name="Role">{facts.role}</Fact>
        <Fact name="Team">{facts.team}</Fact>
        <Fact name="When">{facts.when}</Fact>
        <Fact name="Built with">{facts.builtWith}</Fact>
      </dl>

      {/* You come from a card on the home page or from a row on All work, so it answers to both. */}
      <Grows name={`card-${id}`}>
        <Grows name={`row-${id}`}>
          <div className="shot wide-shot">
            <Scene id={id} alt={shot.alt} focus={shot.focus} />
          </div>
        </Grows>
      </Grows>

      <section className="section block split of-4-8">
        <h2 className="text-heading">
          <span className="opens">The problem</span>
        </h2>
        <div className="stack">
          <p className="text-lead">
            <Read text={problem} />
          </p>
        </div>
      </section>

      <section className="section block inset">
        <h2 id="who" className="text-heading">
          <span className="opens">Who did what</span>
        </h2>
        <div className="contribution">
          <div className="quiet">
            <h3 className="text-label strong">The team</h3>
            <Marks list={team} />
          </div>
          <div>
            <h3 className="text-label strong blue">My part</h3>
            <Marks list={mine} mine />
          </div>
        </div>
      </section>

      {children}

      <section className="section">
        <h2 id="hard" className="text-heading inset over-cells">
          <span className="opens">What was hard</span>
        </h2>
        <div className="cells of-3">
          {hard.map(({ title, text }, i) => (
            <div key={title} className="challenge">
              <span className="text-label quiet">{two(i + 1)}</span>
              <h3 className="text-title">{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="section block split of-4-8">
        <h2 className="text-heading">
          <span className="opens">Result</span>
        </h2>
        <div className="stack">
          <p className="text-lead">
            <Read text={result.text} />
          </p>
          {result.more && <p className="quiet narrow">{result.more}</p>}
        </div>
      </section>

      <section className="section block split of-4-8">
        <h2 className="text-heading">
          <span className="opens">What’s next</span>
        </h2>
        <div className="stack">
          <p className="text-lead">
            <Read text={next} />
          </p>
          <SeeIt project={project} />
        </div>
      </section>

      <NextStep question="Want something like this?" want={want} />
      <SiteLink className="next" to={following.to}>
        <span>
          <span className="text-label">Next case study</span>
          <span className="text-section opens">{following.name}</span>
        </span>
        <Arrow size="long" />
      </SiteLink>
    </div>
  );
}

function Fact({ name, children }: { name: string; children: string }) {
  return (
    <div className="fact">
      <dt className="text-label">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Gray squares for the team, blue ones for JV. */
function Marks({ list, mine }: { list: string[]; mine?: boolean }) {
  return (
    <ul className={mine ? 'marks mine' : 'marks'}>
      {list.map((text) => (
        <li key={text}>
          <span>{text}</span>
        </li>
      ))}
    </ul>
  );
}

function two(number: number) {
  return String(number).padStart(2, '0');
}
