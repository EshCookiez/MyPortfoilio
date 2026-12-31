import type { ReactNode } from 'react';
import { about, certificates, education, experience, tools } from '../../content/home.ts';
import { site } from '../../content/site.ts';
import { Arrow } from '../Arrow.tsx';
import { Read } from '../Read.tsx';
import { SiteLink } from '../SiteLink.tsx';

export function About() {
  return (
    <section className="section" aria-labelledby="about">
      <div className="split of-5-7 about">
        <div className="stack">
          <h2 id="about" className="text-section" tabIndex={-1}>
            <span className="opens">About</span>
          </h2>
          <p className="text-intro">
            <Read text={about.intro} />
          </p>
          <p className="quiet">{about.ai}</p>
          <SiteLink className="bracket" to={site.resume}>
            Résumé, PDF <Arrow />
          </SiteLink>
        </div>
        <ol className="habits">
          {about.habits.map(({ title, text }) => (
            <li key={title} className="habit">
              <h3 className="text-title">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="cells of-many odd">
        <Entries title="Experience" list={experience} />
        <div className="stack lists">
          <Entries title="Education" list={education} />
          <List title="Tools I use">
            <dl className="list terms">
              {tools.map(({ name, list }) => (
                <div key={name}>
                  <dt className="strong">{name}</dt>
                  <dd className="quiet">{list}</dd>
                </div>
              ))}
            </dl>
          </List>
        </div>
        <Entries title="Certificates" list={certificates} />
      </div>
    </section>
  );
}

function Entries({ title, list }: { title: string; list: typeof experience }) {
  return (
    <List title={title}>
      <ul className="list">
        {list.map(({ name, when, more }) => (
          <li key={name}>
            <span className="strong">{name}</span>
            <span className="text-label">{when}</span>
            <span className="more">{more}</span>
          </li>
        ))}
      </ul>
    </List>
  );
}

function List({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="list-title text-label">{title}</h3>
      {children}
    </div>
  );
}
