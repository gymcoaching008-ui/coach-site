"use client";

import { useState } from "react";

type Props = {
  before: string;
  after: string;
  label: string;
  caption: string;
  tone: number;
};

// Before/after slider. Images are placeholders until the coach supplies
// consented photos; swap the two panels for <Image> elements then.
export function Compare({ before, after, label, caption, tone }: Props) {
  const [split, setSplit] = useState(50);

  return (
    <figure className="w-[80%] shrink-0 snap-start sm:w-auto">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-stage-raised select-none">
        <Panel side="after" text={after} tone={tone} />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
          <Panel side="before" text={before} tone={tone} />
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-px bg-chalk/80"
          style={{ left: `${split}%` }}
        >
          <span className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-chalk/80 bg-stage/70 backdrop-blur">
            <svg width="18" height="18" viewBox="0 0 18 18">
              <path d="M6 4L2 9l4 5M12 4l4 5-4 5" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label={`${label}: ${caption}`}
          className="compare-range absolute inset-0 h-full w-full cursor-ew-resize"
        />
      </div>
      <figcaption className="mt-3 text-dust">{caption}</figcaption>
    </figure>
  );
}

function Panel({ side, text, tone }: { side: "before" | "after"; text: string; tone: number }) {
  const isBefore = side === "before";
  const background = isBefore
    ? `linear-gradient(160deg, hsl(${24 + tone} 14% 26%), hsl(${24 + tone} 12% 16%))`
    : `linear-gradient(160deg, hsl(${28 + tone} 38% 46%), hsl(${24 + tone} 30% 24%))`;

  return (
    <div className="absolute inset-0" style={{ background }}>
      <span
        className={`absolute bottom-3 rounded-sm bg-stage/75 px-2 py-1 text-sm text-chalk ${
          isBefore ? "left-3" : "right-3"
        }`}
      >
        {text}
      </span>
    </div>
  );
}
