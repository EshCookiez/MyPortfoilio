import { useState, type CSSProperties } from 'react';
import { measures, testedPages } from '../content/pickleplay.ts';
import { Choices } from './Choices.tsx';

type Measure = (typeof measures)[number];

const tableOrder = ['load', 'performance', 'accessibility', 'download'];

/** Gray for before, blue for after. The bars show one measure at a time, the table holds every number. */
export function SpeedChart() {
  const [picked, setPicked] = useState('load');
  const measure = byId(picked);

  return (
    <section className="section block split of-4-8 early" aria-labelledby="speed">
      <div className="stack">
        <h2 id="speed" className="text-heading">
          <span className="opens">Before and after</span>
        </h2>
        <p className="quiet">
          Four pages, tested as a phone with Google’s Lighthouse, before and after my fixes. “Before” is my rebuild without them. The live site
          scored lower still: 56 for performance.
        </p>
        <Choices name="metric" options={measures} picked={measure.id} onPick={setPicked} labelledBy="speed" />
      </div>
      <div>
        <div className="apart-row">
          <h3 className="text-intro strong">{measure.title}</h3>
          <p className="legend">
            <span>Before</span>
            <span className="after-key">After</span>
          </p>
        </div>
        <p className="quiet">{measure.sense}</p>
        <Bars measure={measure} />
        <div className="scroll" role="region" aria-label="Before and after, all numbers" tabIndex={0}>
          <Table />
        </div>
      </div>
    </section>
  );
}

function Bars({ measure }: { measure: Measure }) {
  return (
    <div className="bars">
      {testedPages.map((page, i) => {
        const [before, after] = valuesOf(measure, i);
        return (
          <div key={page}>
            <span>{page}</span>
            <span className="two">
              <span className="bar">
                <i style={share(before, measure)} />
                {write(before, measure)}
              </span>
              <span className="bar after">
                <i style={share(after, measure)} />
                {write(after, measure)}
              </span>
            </span>
            {/* Shows under the pointer. It repeats what the table says, so screen readers skip it. */}
            <span className="tip" aria-hidden="true">
              {page}: {write(Math.abs(after - before), measure)} {measure.gain}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Table() {
  const columns = tableOrder.map(byId);
  return (
    <table className="table">
      <thead>
        <tr>
          <th scope="col">Page</th>
          {columns.map(({ id, column }) => (
            <th key={id} scope="col">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {testedPages.map((page, i) => (
          <tr key={page} style={{ '--turn': i } as CSSProperties}>
            <th scope="row">{page}</th>
            {columns.map((measure) => {
              const [before, after] = valuesOf(measure, i);
              return (
                <td key={measure.id}>
                  <span className="quiet">{digits(before, measure)}</span> to <strong>{write(after, measure)}</strong>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function byId(id: string) {
  return measures.find((measure) => measure.id === id) ?? (measures[0] as Measure);
}

function valuesOf(measure: Measure, page: number) {
  return measure.values[page] ?? [0, 0];
}

/** How much of the full width the bar takes, from 0 to 1. */
function share(value: number, { full }: Measure) {
  return { '--share': (value / full).toFixed(3) } as CSSProperties;
}

/** Seconds and megabytes keep one decimal, scores have none. */
function digits(value: number, { unit }: Measure) {
  return unit ? value.toFixed(1) : String(value);
}

function write(value: number, measure: Measure) {
  return measure.unit ? `${digits(value, measure)}\u00a0${measure.unit}` : digits(value, measure);
}
