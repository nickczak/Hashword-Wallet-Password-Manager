"use client";

import { useState, Fragment } from "react";
import "./roadmap.css";

type Milestone = { title: string; body: string; goal: string };
const rows = [
  ["Offline CLI + demo"],
  ["Vault format tests"],
  ["Rust vault core"],
  ["CLI integration"],
  ["Linux desktop", "GrapheneOS"],
  ["Portable backups"],
  ["Reviewed release"],
];

export default function Roadmap({ milestones }: { milestones: Milestone[] }) {
  const [selected, setSelected] = useState(1);
  const steps = [
    {
      title: "Offline CLI and browser demo",
      body: "Create an encrypted vault from the terminal or explore the interface with fictional data in the browser.",
      goal: "the CLI saves and reopens a local vault and the demo runs independently.",
    },
    ...milestones,
  ];
  const step = steps[selected];
  const detail = (
    <section className="map-detail" aria-live="polite">
      <small>
        Milestone {selected + 1} / {steps.length}
      </small>
      <h2>{step.title}</h2>
      <p>{step.body}</p>
      <h3>{selected === 0 ? "Complete" : "Done when"}</h3>
      <p>{step.goal[0].toUpperCase() + step.goal.slice(1)}</p>
    </section>
  );
  return (
    <div className="roadmap">
      <h1>Linux and GrapheneOS roadmap</h1>
      <p>
        One encrypted vault, offline on both platforms. Select a milestone to
        see how we’ll verify it.
      </p>
      <div className="map-layout">
        <div role="group" aria-label="Milestones in development order">
          {rows.map((row, i) => {
            const fork = row.length === 2;
            const join = rows[i - 1]?.length === 2;
            const start = rows.slice(0, i).flat().length;
            return (
              <Fragment key={row[0]}>
                {i > 0 && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 100 36"
                    preserveAspectRatio="none"
                    width="100%"
                    height="36"
                  >
                    <path
                      vectorEffect="non-scaling-stroke"
                      fill="none"
                      stroke={i === 1 ? "#39ff14" : "#586358"}
                      strokeWidth="1.5"
                      d={
                        fork
                          ? "M50 0V18H25V36 M50 18H75V36"
                          : join
                            ? "M25 0V18H75V0 M50 18V36"
                            : "M50 0V36"
                      }
                    />
                  </svg>
                )}
                <div className="map-row">
                  {row.map((label, j) => {
                    const id = start + j;
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={selected === id}
                        onClick={() => setSelected(id)}
                      >
                        <small>
                          {id === 0
                            ? "✓ Complete"
                            : id === 1
                              ? "Up next"
                              : "Planned"}
                        </small>
                        {label}
                      </button>
                    );
                  })}
                </div>
                {selected >= start && selected < start + row.length && (
                  <div className="map-mobile">{detail}</div>
                )}
              </Fragment>
            );
          })}
        </div>
        <div className="map-side">{detail}</div>
      </div>
    </div>
  );
}
