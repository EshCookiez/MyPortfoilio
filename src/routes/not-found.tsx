import { Arrow } from '../components/Arrow.tsx';
import { Picture } from '../components/Picture.tsx';
import { SiteLink } from '../components/SiteLink.tsx';
import { pages } from '../content/pages.ts';
import { pageMeta } from '../lib/meta.ts';

export const meta = () => pageMeta(pages.notFound);

export default function NotFound() {
  return (
    <div className="frame">
      <div className="lost split of-7-5 middle">
        <div className="stack">
          <p className="text-label quiet">Error 404</p>
          <h1 className="text-display">
            This page{' '}
            <br />
            doesn’t <span className="off">work.</span>
          </h1>
          <p className="text-intro">The address may be old or mistyped. The rest of the site still stands.</p>
          <div className="line-up">
            <SiteLink className="bracket" to="/">
              Go home <Arrow />
            </SiteLink>
            <SiteLink className="link text-button" to={pages.work.path}>
              See all work
            </SiteLink>
          </div>
        </div>
        <div>
          <Picture
            name="object-broken-arch"
            alt="A stone arch with its blue keystone fallen to the ground"
            sizes="(max-width: 736px) 95vw, 660px"
            when="now"
          />
        </div>
      </div>
    </div>
  );
}
