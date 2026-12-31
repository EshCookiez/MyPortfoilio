import { useRef } from 'react';
import { site } from '../../content/site.ts';
import { usePull } from '../../lib/pull.ts';
import { Arrow } from '../Arrow.tsx';
import { Picture } from '../Picture.tsx';
import { SiteLink } from '../SiteLink.tsx';
import { useDepth } from './depth.ts';

/** Who JV is, what JV makes, and where to go next. */
export function Hero() {
  const hero = useRef<HTMLElement>(null);
  useDepth(hero);
  const viewWork = usePull<HTMLAnchorElement>();

  return (
    <section className="hero" ref={hero}>
      <div className="art ribbon">
        {/* The ribbon is soft, so phones get a smaller file than its place asks for. */}
        <Picture name="ribbon" alt="" sizes="(max-width: 736px) 75vw, min(716px, 49.7vw)" when="now" />
      </div>
      <span className="pixels wide-only" aria-hidden="true" />
      <Picture
        className="art portrait"
        name="portrait"
        alt="JV Bayona in a black suit, white shirt, black tie and round glasses, looking up and to the left"
        sizes="(max-width: 736px) 108vw, min(700px, 48.6vw)"
        when="first"
      />
      <div className="reach" />
      <div className="hero-copy">
        <p className="crumbs text-label">
          <span>Web</span>
          <span aria-hidden="true">/</span>
          <span>Mobile</span>
          <span aria-hidden="true">/</span>
          <span>Interactive</span>
        </p>
        <h1 className="text-hero">
          I make digital{' '}
          <br />
          things <span className="blue turns-blue">work.</span>
        </h1>
        <p className="hero-name">
          <strong>{site.name}</strong> — {site.role}
        </p>
        <p className="hero-line text-intro">
          I build websites, web apps and mobile apps, and the tools teams run them with. Right now I work on Homes.ph, a real estate platform.
        </p>
        <div className="line-up">
          <SiteLink className="bracket" to="/#work" ref={viewWork}>
            View work <Arrow />
          </SiteLink>
          <SiteLink className="link text-button" to="/#contact">
            Contact
          </SiteLink>
        </div>
      </div>
      <p className="place text-label">
        Cebu City,{' '}
        <br />
        Philippines{' '}
        <br />
        GMT+8
      </p>
    </section>
  );
}
