"use client";

import { useState, useRef } from "react";
import "./roadmap.css";

type Milestone = { title: string; paragraphs: string[] };
// Horizontal positions are percentages. Each row has an equal vertical gap.
const nodes = [
  { label: "Offline CLI + demo", x: 50, row: 0, parents: [] },
  { label: "Vault format tests", x: 31, row: 1, parents: [0] },
  { label: "Rust vault core", x: 65, row: 2, parents: [1] },
  { label: "CLI integration", x: 46, row: 3, parents: [2] },
  { label: "Linux desktop", x: 24, row: 4, parents: [3] },
  { label: "GrapheneOS", x: 76, row: 4, parents: [3] },
  { label: "Vault transfers", x: 58, row: 5, parents: [4, 5] },
  { label: "Signed builds", x: 39, row: 6, parents: [6] },
];

export default function Roadmap({ milestones }: { milestones: Milestone[] }) {
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const steps = [
    {
      title: "What works today",
      paragraphs: [
        "I can run hashword in my terminal, unlock my vault once and get to my passwords and wallets offline.",
        "The website lets you try the interface with Neil Martini’s logins. It can’t open the file on your computer.",
      ],
    },
    ...milestones,
  ];
  const step = steps[selected];
  return (
    <div
      className="roadmap"
      role="group"
      aria-label="Linux and GrapheneOS roadmap"
    >
      <svg aria-hidden="true" viewBox="0 0 100 6" preserveAspectRatio="none">
        {nodes.map(({ x, row, parents }) =>
          parents.map((parent) => {
            const from = nodes[parent];
            const mid = (row + from.row) / 2;
            return (
              <path
                key={parent + "-" + row + "-" + x}
                d={`M ${from.x} ${from.row} C ${from.x} ${mid + 0.16}, ${x} ${mid - 0.16}, ${x} ${row}`}
                vectorEffect="non-scaling-stroke"
                stroke={parent === 0 ? "#39ff14" : "#607c65"}
              />
            );
          }),
        )}
      </svg>
      {nodes.map(({ label, x, row }, id) => (
        <button
          className="map-node"
          key={label}
          type="button"
          style={{ left: x + "%", top: (row / 6) * 100 + "%" }}
          aria-haspopup="dialog"
          onClick={() => {
            setSelected(id);
            dialog.current?.showModal();
          }}
        >
          <small>
            {id === 0 ? "✓ Complete" : id === 1 ? "Up next" : "Planned"}
          </small>
          {label}
        </button>
      ))}
      <dialog
        ref={dialog}
        aria-labelledby="step-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <article>
          <h2 id="step-title">{step.title}</h2>
          {step.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <form method="dialog">
            <button>Close</button>
          </form>
        </article>
      </dialog>
    </div>
  );
}
