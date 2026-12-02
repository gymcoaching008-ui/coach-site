"use client";

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from "react";

// Marks a block for the scroll reveal. Children opt in with the classes
// .mask, .fade, .draw and .num (see globals.css). Content stays visible
// when it is already on screen at load, without JavaScript, and when the
// visitor prefers reduced motion.
export function Reveal({
  as: Tag = "div",
  id,
  className = "",
  style,
  children,
}: {
  as?: ElementType;
  id?: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "waiting" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.88) return;

    setState("waiting");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("shown");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} data-reveal={state} className={className} style={style}>
      {children}
    </Tag>
  );
}
