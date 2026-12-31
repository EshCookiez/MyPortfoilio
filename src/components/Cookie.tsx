import cookie from '../../art/cookie.svg?raw';

/** JV’s logo. It stands in the page itself, so it is there from the first moment. The link around it says the name. */
export function Cookie() {
  return <span className="cookie" aria-hidden="true" dangerouslySetInnerHTML={{ __html: cookie }} />;
}
