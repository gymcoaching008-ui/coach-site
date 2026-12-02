"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

type HeroText = {
  title: string;
  lead: string;
  primary: string;
  secondary: string;
  rulerLabel: string;
  rulerStart: string;
  rulerEnd: string;
  rulerCaption: string;
  cardLabel: string;
  cardWeek: string;
  cardOf: string;
  cardWeight: string;
  cardTasks: string[];
  cardNext: string;
  cardExample: string;
};

// Example data for the card: twelve weekly weigh-ins, trending down.
const weights = [84.0, 83.4, 83.1, 82.3, 81.9, 81.6, 80.8, 80.5, 79.9, 79.4, 79.1, 78.6];

const START_DELAY = 900; // ms, after the headline has risen
const DURATION = 2600; // ms, week 1 to week 12

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function Hero({ lang, t }: { lang: string; t: HeroText }) {
  const [p, setP] = useState(0);
  const raf = useRef(0);

  const cardRef = useRef<HTMLDivElement>(null);

  // Runs once, when the card is on screen: at load on desktop,
  // or when the visitor scrolls to it on a phone.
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
        const linear = Math.min(Math.max((now - start - delay) / DURATION, 0), 1);
        setP(ease(linear));
        if (linear < 1) raf.current = requestAnimationFrame(tick);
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
      { threshold: 0.5 },
    );
    if (cardRef.current) io.observe(cardRef.current);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf.current);
    };
  }, []);

  const words = t.title.split(" ");

  return (
    <section className="mx-auto max-w-6xl px-6 pt-32 pb-20 md:px-10 md:pt-44 md:pb-28">
      <div className="grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
        <div className="lg:col-span-7">
          <h1
            aria-label={t.title}
            className="text-[clamp(2.75rem,6.6vw,5.4rem)] font-light leading-[1.04] tracking-[-0.035em]"
          >
            {words.map((word, i) => (
              <span key={i} aria-hidden="true" className="-my-[0.12em] inline-block overflow-hidden py-[0.12em] align-bottom">
                <span className="word-rise inline-block" style={{ animationDelay: `${120 + i * 70}ms` }}>
                  {word}
                </span>
                {i < words.length - 1 && " "}
              </span>
            ))}
          </h1>

          <p className="fade-in mt-10 max-w-[40ch] text-lg text-mute md:text-xl md:leading-relaxed" style={{ animationDelay: "650ms" }}>
            {t.lead}
          </p>
          <div className="fade-in mt-10 flex flex-wrap items-center gap-x-8 gap-y-4" style={{ animationDelay: "780ms" }}>
            <Link
              href={`/${lang}/sign-up`}
              className="group inline-flex items-center gap-3 rounded-full bg-pine px-7 py-3.5 font-medium text-paper transition-colors hover:bg-pine-deep"
            >
              {t.primary}
              <span
                aria-hidden="true"
                className="h-px w-4 bg-paper/70 transition-all duration-300 group-hover:w-6 group-hover:bg-paper"
              />
            </Link>
            <a
              href="#plans"
              className="font-medium underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:decoration-ink"
            >
              {t.secondary}
            </a>
          </div>
        </div>

        <div ref={cardRef} className="fade-in lg:col-span-5" style={{ animationDelay: "500ms" }}>
          <WeekCard t={t} p={p} />
        </div>
      </div>

      <WeekRuler t={t} p={p} />
    </section>
  );
}

function WeekCard({ t, p }: { t: HeroText; p: number }) {
  const week = 1 + Math.round(p * 11);
  const weight = weights[week - 1];

  // Sparkline geometry
  const w = 260;
  const h = 72;
  const min = 78;
  const max = 84.5;
  const pts = weights.map((v, i) => [(i / 11) * w, h - ((v - min) / (max - min)) * h] as const);
  const path = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const [cx, cy] = pts[week - 1];
  const tasksDone = [0.3, 0.62, 0.97].filter((at) => p >= at).length;

  return (
    <figure
      aria-label={t.cardLabel}
      className="relative mx-auto max-w-sm rounded-[1.75rem] border border-line bg-white/70 p-7 shadow-[0_1px_0_rgb(31_36_32/0.04),0_24px_48px_-24px_rgb(31_36_32/0.18)] backdrop-blur lg:ml-auto"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-mute">{t.cardWeek}</p>
          <p className="mt-1 text-5xl font-extralight leading-none tracking-[-0.04em] tabular-nums">
            {week}
            <span className="ml-2 text-base font-normal tracking-normal text-mute">{t.cardOf}</span>
          </p>
        </div>
        <span className="rounded-full border border-line px-2.5 py-1 text-xs text-mute">{t.cardExample}</span>
      </div>

      <div className="mt-8">
        <div className="flex items-baseline justify-between text-sm">
          <span className="text-mute">{t.cardWeight}</span>
          <span className="tabular-nums">{weight.toFixed(1)} kg</span>
        </div>
        <svg viewBox={`-6 -6 ${w + 12} ${h + 12}`} className="mt-3 w-full overflow-visible" aria-hidden="true">
          <path d={path} fill="none" stroke="var(--color-line)" strokeWidth="1.25" />
          <path
            d={path}
            fill="none"
            stroke="var(--color-ink)"
            strokeWidth="1.25"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={1 - (week - 1) / 11}
            style={{ transition: "stroke-dashoffset 220ms linear" }}
          />
          <circle cx={cx} cy={cy} r="4" fill="var(--color-pine)" style={{ transition: "cx 220ms linear, cy 220ms linear" }} />
        </svg>
      </div>

      <ul className="mt-7 space-y-2.5 border-t border-line pt-6 text-[0.95rem]">
        {t.cardTasks.map((task, i) => {
          const done = i < tasksDone;
          return (
            <li key={task} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border transition-colors duration-300 ${
                  done ? "border-pine bg-pine" : "border-line"
                }`}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" className={`transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}>
                  <path d="M2 5.2l2 2L8 3" fill="none" stroke="var(--color-paper)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className={done ? "text-ink" : "text-mute"}>{task}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-sm text-mute">{t.cardNext}</p>
    </figure>
  );
}

function WeekRuler({ t, p }: { t: HeroText; p: number }) {
  return (
    <figure className="fade-in mt-24 md:mt-28" style={{ animationDelay: "800ms" }} aria-label={t.rulerLabel}>
      <div className="relative h-10" aria-hidden="true">
        <div className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <div className="absolute inset-x-0 top-1/2 h-px origin-left bg-ink" style={{ transform: `scaleX(${p})` }} />
        {Array.from({ length: 12 }, (_, i) => {
          const reached = p * 11 >= i - 0.001;
          return (
            <span
              key={i}
              className={`absolute top-1/2 w-px -translate-y-1/2 transition-colors duration-300 ${i === 0 || i === 11 ? "h-6" : "h-2.5"} ${
                reached ? "bg-ink" : "bg-ink/25"
              }`}
              style={{ left: `${(i / 11) * 100}%` }}
            />
          );
        })}
        <span
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-pine ring-4 ring-paper"
          style={{ left: `${p * 100}%` }}
        />
      </div>
      <div className="mt-3 flex justify-between text-sm text-mute" aria-hidden="true">
        <span>{t.rulerStart}</span>
        <span>{t.rulerEnd}</span>
      </div>
      <figcaption className="mt-8 max-w-[40ch] text-mute">{t.rulerCaption}</figcaption>
    </figure>
  );
}
