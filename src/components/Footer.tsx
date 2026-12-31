import { pages } from '../content/pages.ts';
import { site } from '../content/site.ts';
import { usePath } from '../lib/path.ts';
import { SiteLink } from './SiteLink.tsx';

export function Footer() {
  const isHome = usePath() === pages.home.path;
  return (
    <footer className="footer">
      <div className="frame text-label">
        <span>{site.copyright}</span>
        <span>{site.place}</span>
        <a className="link plain" href={`mailto:${site.email}`}>
          {site.email}
        </a>
        {/* The key makes it a new link instead of the old one with other words. Editing those crashed a test version of Safari’s engine. */}
        <SiteLink key={isHome ? 'top' : 'home'} className="link" to={isHome ? '/#top' : '/'}>
          {isHome ? 'Back to top' : 'Back to home'}
        </SiteLink>
      </div>
    </footer>
  );
}
