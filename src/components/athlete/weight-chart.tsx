"use client";

import { useEffect, useRef, useState } from "react";

// Weight over time: one series, 2px line, 8px markers with a surface ring,
// recessive grid, the latest value labelled directly. Hover (or arrow keys)
// moves a crosshair that snaps to the nearest check-in. The same values are
// in the table under the chart, so nothing depends on hovering.

type Point = { date: string; kg: number };

export function WeightChart({ points, lang, label }: { points: Point[]; lang: "en" | "el"; label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const H = 260;
  const pad = { top: 20, right: 64, bottom: 30, left: 44 };
  const iw = width - pad.left - pad.right;
  const ih = H - pad.top - pad.bottom;

  const t = points.map((p) => new Date(`${p.date}T12:00:00Z`).getTime());
  const t0 = Math.min(...t);
  const t1 = Math.max(...t);
  const kgs = points.map((p) => p.kg);
  const lo = Math.floor(Math.min(...kgs) - 1);
  const hi = Math.ceil(Math.max(...kgs) + 1);
  const step = niceStep((hi - lo) / 4);
  const yMin = Math.floor(lo / step) * step;
  const yMax = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = yMin; v <= yMax + 1e-9; v += step) ticks.push(Math.round(v * 10) / 10);

  const x = (ms: number) => pad.left + (t1 === t0 ? iw / 2 : ((ms - t0) / (t1 - t0)) * iw);
  const y = (kg: number) => pad.top + ih - ((kg - yMin) / (yMax - yMin)) * ih;
  const pts = points.map((p, i) => ({ ...p, px: x(t[i]), py: y(p.kg) }));
  const path = pts.map((p, i) => `${i ? "L" : "M"}${p.px.toFixed(1)} ${p.py.toFixed(1)}`).join(" ");

  const fmtKg = (v: number) => new Intl.NumberFormat(lang === "el" ? "el-GR" : "en-GB", { maximumFractionDigits: 1 }).format(v);
  const fmtDay = (iso: string, withYear = false) =>
    new Intl.DateTimeFormat(lang === "el" ? "el-GR" : "en-GB", { day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}) }).format(new Date(`${iso}T12:00:00Z`));

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - r.left + pad.left;
    let best = 0;
    pts.forEach((p, i) => { if (Math.abs(p.px - mx) < Math.abs(pts[best].px - mx)) best = i; });
    setActive(best);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setActive((a) => Math.min(pts.length - 1, (a ?? -1) + 1));
    else if (e.key === "ArrowLeft") setActive((a) => Math.max(0, (a ?? pts.length) - 1));
    else if (e.key === "Escape") setActive(null);
    else return;
    e.preventDefault();
  };

  const last = pts[pts.length - 1];
  const a = active !== null ? pts[active] : null;
  const xLabels = pts.length <= 6 ? pts : [pts[0], pts[Math.floor(pts.length / 2)], last];

  return (
    <div ref={box} className="relative">
      <svg
        width={width}
        height={H}
        role="img"
        aria-label={`${label}: ${pts.map((p) => `${fmtDay(p.date)} ${fmtKg(p.kg)} kg`).join(", ")}`}
        tabIndex={0}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
        className="block overflow-visible outline-none focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine"
      >
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.left} x2={pad.left + iw} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeWidth="1" />
            <text x={pad.left - 10} y={y(v)} dy="0.32em" textAnchor="end" fontSize="12" fill="var(--color-mute)" className="tabular-nums">{fmtKg(v)}</text>
          </g>
        ))}
        {xLabels.map((p, i) => (
          <text key={`${p.date}-${i}`} x={p.px} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--color-mute)">{fmtDay(p.date)}</text>
        ))}

        {a && <line x1={a.px} x2={a.px} y1={pad.top} y2={pad.top + ih} stroke="var(--color-ink)" strokeOpacity="0.35" strokeWidth="1" />}

        {pts.length > 1 && <path d={path} fill="none" stroke="var(--color-pine)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />}
        {pts.map((p, i) => (
          <circle key={i} cx={p.px} cy={p.py} r={active === i ? 5.5 : 4} fill="var(--color-pine)" stroke="var(--color-paper)" strokeWidth="2" />
        ))}

        {/* Direct label on the latest value */}
        <text x={last.px + 10} y={last.py} dy="0.32em" fontSize="13" fontWeight="600" fill="var(--color-ink)" className="tabular-nums">
          {fmtKg(last.kg)} kg
        </text>

        <rect
          x={pad.left}
          y={pad.top}
          width={iw}
          height={ih}
          fill="transparent"
          onPointerMove={onMove}
          onPointerLeave={() => setActive(null)}
        />
      </svg>

      {a && (
        <div
          role="status"
          className="pointer-events-none absolute z-10 rounded-xl border border-line bg-white px-3 py-2 text-sm shadow-[0_12px_30px_-16px_rgb(31_36_32/0.35)]"
          style={{ left: Math.min(Math.max(a.px - 60, 0), width - 130), top: Math.max(a.py - 64, 0) }}
        >
          <p className="font-semibold tabular-nums">{fmtKg(a.kg)} kg</p>
          <p className="text-mute">{fmtDay(a.date, true)}</p>
        </div>
      )}
    </div>
  );
}

function niceStep(raw: number) {
  const steps = [0.5, 1, 2, 2.5, 5, 10];
  return steps.find((s) => s >= raw) ?? 10;
}
