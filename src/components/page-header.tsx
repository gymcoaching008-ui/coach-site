// Opening block for inner pages. Uses the hero's CSS load animation
// (.hero .mask / .hero .fade), so nothing waits on JavaScript.
export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <section className="hero mx-auto max-w-[1200px] px-6 pt-36 pb-16 md:px-8 md:pt-48 md:pb-24">
      <h1 className="text-[clamp(2.9rem,6.4vw,5.25rem)] leading-[1.02] font-light tracking-[-0.04em]">
        <span className="mask">
          <span style={{ animationDelay: "120ms" }}>{title}</span>
        </span>
      </h1>
      {lead && (
        <p className="fade mt-8 max-w-[52ch] text-lg leading-relaxed text-mute md:text-[1.1875rem]" style={{ animationDelay: "350ms" }}>
          {lead}
        </p>
      )}
      {children}
    </section>
  );
}
