/** The arrow that says "this way". The words beside it say where, so screen readers skip it. Out: to another site. */
export function Arrow({ size }: { size?: 'short' | 'long' | 'out' }) {
  return (
    <svg className={size ? `arrow ${size}` : 'arrow'} viewBox="0 0 26 14" aria-hidden="true">
      <path d="M0 7h24M18 1l6 6-6 6" />
    </svg>
  );
}
