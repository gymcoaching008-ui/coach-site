"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Dial } from "./dial";

type HeroText = {
  title: string;
  titleLines: string[];
  lead: string;
  primary: string;
  secondary: string;
  spots: string;
  cardLabel: string;
  cardWeek: string;
  cardOf: string;
  cardWeight: string;
  cardTasks: string[];
  cardNext: string;
  cardExample: string;
  cardToday: string;
  cardWorkout: string;
  exercises: string[][];
  cardNutrition: string;
  macros: string[][];
};

// Example data: twelve weekly weigh-ins, trending down.
const WEIGHTS = [84.0, 83.4, 83.1, 82.3, 81.9, 81.6, 80.8, 80.5, 79.9, 79.4, 79.1, 78.6];
const MACRO_FILL = [0.8, 0.62, 0.45];

const START_DELAY = 1300; // ms: after the headline and cards have arrived
const DURATION = 3000; // ms: week 1 to week 12
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Hero({ lang, t }: { lang: string; t: HeroText }) {
  const [p, setP] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const raf = useRef(0);

  // The week sequence runs once the cards are on screen
  // (at load on desktop, on scroll on a phone).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    const mountedAt = performance.now();
    const run = () => {
      const delay = Math.max(0, START_DELAY - (performance.now() - mountedAt));
      let start = 0;
      const tick = (now: number) => {
        if (!start) start = now;
        const lin = Math.min(Math.max((now - start - delay) / DURATION, 0), 1);
        setP(ease(lin));
        if (lin < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.35 },
    );
    if (stageRef.current) io.observe(stageRef.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setTilt({ x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 });
  };

  return (
    <section className="hero relative overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 px-6 pt-32 pb-24 md:px-8 md:pt-40 md:pb-32 lg:grid-cols-[1.12fr_1fr]">
        <div className="relative z-10">
          <p className="fade mb-8 flex items-center gap-2.5 text-sm text-mute" style={{ animationDelay: "100ms" }}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className="overflow-visible">
              <circle className="ping" cx="5" cy="5" r="4" fill="var(--color-pine)" />
              <circle cx="5" cy="5" r="4" fill="var(--color-pine)" />
            </svg>
            {t.spots}
          </p>

          <h1 aria-label={t.title} className="text-[clamp(2.9rem,5.6vw,4.75rem)] font-light leading-[1.02] tracking-[-0.04em]">
            {t.titleLines.map((line, i) => (
              <span key={i} className="mask" aria-hidden="true">
                <span
                  className={i === t.titleLines.length - 1 ? "text-pine" : undefined}
                  style={{ animationDelay: `${150 + i * 120}ms` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>

          <p className="fade mt-10 max-w-[40ch] text-lg leading-relaxed text-mute md:text-[1.1875rem]" style={{ animationDelay: "750ms" }}>
            {t.lead}
          </p>

          <div className="fade mt-10 flex flex-wrap items-center gap-7" style={{ animationDelay: "900ms" }}>
            <Link
              href={`/${lang}/sign-up`}
              className="btn inline-flex min-h-14 items-center gap-3.5 rounded-full bg-pine px-7 font-medium text-paper"
            >
              {t.primary}
              <span aria-hidden="true" className="ln block h-px w-4 bg-current" />
            </Link>
            <a href="#plans" className="link pb-0.5 font-medium">
              {t.secondary}
            </a>
          </div>
        </div>

        <div
          ref={stageRef}
          onPointerMove={onMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          className="relative flex h-[540px] items-center justify-center sm:h-[600px]"
        >
          <div
            aria-hidden="true"
            className="breathe absolute h-[420px] w-[420px] rounded-full sm:h-[520px] sm:w-[520px]"
            style={{ background: "radial-gradient(closest-side, rgb(46 74 60 / 0.13), rgb(46 74 60 / 0))" }}
          />
          <div className="dial-in absolute h-[440px] w-[440px] sm:h-[560px] sm:w-[560px]">
            <Dial progress={p} className="h-full w-full" />
          </div>

          <WorkoutCard t={t} />
          <NutritionCard t={t} />

          <div className="card-main relative z-10 w-[300px] sm:w-[330px] lg:mr-20">
            <WeekCard t={t} p={p} tilt={tilt} />
          </div>
        </div>
      </div>
    </section>
  );
}

const glass =
  "rounded-[22px] border border-line-soft bg-white/70 p-5 shadow-[0_30px_60px_-36px_rgb(31_36_32/0.3)] backdrop-blur-md sm:p-[22px]";

function WorkoutCard({ t }: { t: HeroText }) {
  return (
    <div aria-hidden="true" className={`card-a absolute top-2 left-0 w-[220px] sm:top-6 sm:w-[250px] ${glass}`}>
      <p className="text-[13px] text-mute">{t.cardToday}</p>
      <p className="mt-1 mb-4 text-[17px] font-medium">{t.cardWorkout}</p>
      <div className="flex flex-col gap-2.5 text-sm">
        {t.exercises.map(([name, sets]) => (
          <div key={name} className="flex justify-between gap-3 border-t border-paper-deep pt-2.5">
            <span>{name}</span>
            <span className="text-mute tabular-nums">{sets}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NutritionCard({ t }: { t: HeroText }) {
  return (
    <div aria-hidden="true" className={`card-b absolute right-0 bottom-0 z-20 hidden sm:block w-[210px] sm:bottom-6 sm:w-[236px] lg:-right-2 ${glass} bg-white/85`}>
      <p className="text-[13px] text-mute">{t.cardNutrition}</p>
      <p className="mt-1 mb-4 text-[28px] font-extralight tracking-[-0.03em] tabular-nums">
        2.300 <span className="text-sm font-normal tracking-normal text-mute">kcal</span>
      </p>
      <div className="flex flex-col gap-2.5 text-[13px]">
        {t.macros.map(([label, value], i) => (
          <div key={label} className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <span>{label}</span>
              <span className="text-mute">{value}</span>
            </div>
            <div className="h-[3px] overflow-hidden rounded-full bg-paper-deep">
              <div
                className="bar h-full origin-left rounded-full bg-pine"
                style={{ transform: `scaleX(${MACRO_FILL[i]})`, animationDelay: `${1200 + i * 150}ms` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeekCard({ t, p, tilt }: { t: HeroText; p: number; tilt: { x: number; y: number } }) {
  const week = 1 + Math.round(p * 11);

  const W = 280;
  const H = 80;
  const MIN = 78;
  const MAX = 84.5;
  const pts = WEIGHTS.map((v, i) => [(i / 11) * W, H - ((v - MIN) / (MAX - MIN)) * H] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const head = p * 11;
  const i0 = Math.floor(head);
  const f = head - i0;
  const a = pts[Math.min(i0, 11)];
  const b = pts[Math.min(i0 + 1, 11)];
  const dotX = a[0] + (b[0] - a[0]) * f;
  const dotY = a[1] + (b[1] - a[1]) * f;
  const done = [0.3, 0.62, 0.97].map((at) => p >= at);
  const weight = WEIGHTS[week - 1].toFixed(1);

  return (
    <figure
      aria-label={t.cardLabel}
      className="tilt rounded-[28px] border border-line-soft bg-white p-7 shadow-[0_1px_0_rgb(31_36_32/0.04),0_50px_90px_-40px_rgb(31_36_32/0.35)] will-change-transform"
      style={{ transform: `perspective(1200px) rotateY(${(tilt.x * 10).toFixed(2)}deg) rotateX(${(-tilt.y * 10).toFixed(2)}deg)` }}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] text-mute">{t.cardWeek}</p>
          <p className="mt-1.5 text-[56px] leading-none font-extralight tracking-[-0.05em] tabular-nums">
            {week}
            <span className="ml-2 text-[15px] font-normal tracking-normal text-mute">{t.cardOf}</span>
          </p>
        </div>
        <span className="rounded-full border border-line-soft px-2.5 py-1 text-xs text-mute">{t.cardExample}</span>
      </div>

      <div className="mt-7 flex justify-between text-sm">
        <span className="text-mute">{t.cardWeight}</span>
        <span className="tabular-nums">{weight} kg</span>
      </div>
      <svg viewBox="-8 -8 296 96" aria-hidden="true" className="mt-2.5 block w-full overflow-visible">
        <defs>
          <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-pine)" stopOpacity="0.16" />
            <stop offset="1" stopColor="var(--color-pine)" stopOpacity="0" />
          </linearGradient>
          <clipPath id="hero-reveal">
            <rect x="-8" y="-8" width={dotX + 8} height="96" />
          </clipPath>
        </defs>
        <path d={area} fill="url(#hero-area)" clipPath="url(#hero-reveal)" />
        <path d={line} fill="none" stroke="var(--color-line-soft)" strokeWidth="1.25" />
        <path d={line} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeLinejoin="round" clipPath="url(#hero-reveal)" />
        <circle className="ping" cx={dotX} cy={dotY} r="4" fill="var(--color-pine)" />
        <circle cx={dotX} cy={dotY} r="4.5" fill="var(--color-pine)" stroke="#fff" strokeWidth="2" />
      </svg>

      <div className="mt-6 flex flex-col gap-3 border-t border-paper-deep pt-5 text-[15px]">
        {t.cardTasks.map((task, i) => (
          <div key={task} className={`tk flex items-center gap-3 ${done[i] ? "on" : ""}`}>
            <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
              <circle className="c" cx="10" cy="10" r="9" strokeWidth="1" />
              <path d="M6 10.4l2.6 2.6L14 7.4" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{task}</span>
          </div>
        ))}
      </div>
      <p className="mt-5 text-[13px] text-mute">{t.cardNext}</p>
    </figure>
  );
}
