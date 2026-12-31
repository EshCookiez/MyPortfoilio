type Props = {
  name: string;
  label: string;
  /** What to change, once someone has pressed Send. */
  error?: string;
  onChange: () => void;
  /** For a short answer. */
  type?: 'text' | 'email';
  autoComplete?: string;
  /** For a long one: how many lines it shows. */
  rows?: number;
  /** What someone could answer. It shows while the box is empty. */
  example?: string;
};

/** One question and its answer. The room for a remark is always there, so nothing jumps when one appears. */
export function Field({ name, label, error, onChange, type, autoComplete, rows, example }: Props) {
  const shared = { id: name, name, onChange, placeholder: example, 'aria-describedby': `${name}-message`, 'aria-invalid': Boolean(error) };
  return (
    <div className="field">
      <label>
        <span className="strong">{label}</span>
        {rows ? <textarea {...shared} rows={rows} /> : <input {...shared} type={type} autoComplete={autoComplete} />}
      </label>
      <p className="message bad" id={`${name}-message`}>
        {error && (
          <>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <circle cx="8" cy="8" r="7" />
              <path d="M8 4.2v4.6M8 10.6v1.6" />
            </svg>
            <span>{error}</span>
          </>
        )}
      </p>
    </div>
  );
}
