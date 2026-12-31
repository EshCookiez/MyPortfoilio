import type { ComponentProps } from 'react';
import { Link } from 'react-router';

type Props = Omit<ComponentProps<'a'>, 'href'> & { to: string };

/**
 * A link to a page of this site, to one of its files, or to another site.
 * They all open in the same tab, so the Back button keeps working.
 */
export function SiteLink({ to, ...rest }: Props) {
  const isPage = to.startsWith('/') && !to.startsWith('/files/');
  return isPage ? <Link to={to} prefetch="intent" {...rest} /> : <a href={to} {...rest} />;
}
