type Props = { id: string; title: string; count: number; children: React.ReactNode };

/** The name of a section, how many things are in it, and one line about them. */
export function SectionHead({ id, title, count, children }: Props) {
  return (
    <div className="head split of-7-5">
      <h2 id={id} className="text-section" tabIndex={-1}>
        <span className="opens">
          {title}
          <span className="count text-label">( {String(count).padStart(2, '0')} )</span>
        </span>
      </h2>
      <p className="text-intro">{children}</p>
    </div>
  );
}
