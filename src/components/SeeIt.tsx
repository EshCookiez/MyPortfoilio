import type { Featured } from '../content/types.ts';
import { Arrow } from './Arrow.tsx';
import { SiteLink } from './SiteLink.tsx';

/** On a project’s page, at the top and near the end: the buttons to its live site and its code, if there is one to see. */
export function SeeIt({ project: { visit, code } }: { project: Featured }) {
  if (!visit && !code) return null;
  return (
    <div className="line-up">
      {visit && (
        <SiteLink className="button" to={`https://${visit}`}>
          Visit {visit} <Arrow size="out" />
        </SiteLink>
      )}
      {code && (
        <SiteLink className="bracket" to={code}>
          Code on GitHub <Arrow size="out" />
        </SiteLink>
      )}
    </div>
  );
}
