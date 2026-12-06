import Link from "next/link";

// Shown inside the normal layout. It can't tell the visitor's language,
// so it says it in both, Greek first (Greek is the default).
export default function NotFound() {
  return (
    <section className="hero mx-auto flex min-h-[70dvh] max-w-[1200px] flex-col justify-center px-6 pt-32 pb-24 md:px-8">
      <p className="fade text-sm text-mute tabular-nums" style={{ animationDelay: "60ms" }}>404</p>
      <h1 className="mt-4 text-[clamp(2.6rem,6vw,4.75rem)] leading-[1.04] font-light tracking-[-0.04em]">
        <span className="mask"><span style={{ animationDelay: "120ms" }}>Η σελίδα δεν υπάρχει</span></span>
        <span className="mask text-mute"><span style={{ animationDelay: "240ms" }}>This page doesn&apos;t exist</span></span>
      </h1>
      <p className="fade mt-6 max-w-[48ch] text-lg text-mute" style={{ animationDelay: "360ms" }}>
        Ο σύνδεσμος μπορεί να είναι παλιός ή λάθος. The link may be old or mistyped.
      </p>
      <div className="fade mt-10 flex flex-wrap gap-4" style={{ animationDelay: "460ms" }}>
        <Link href="/el" className="btn inline-flex min-h-12 items-center rounded-full bg-pine px-6 font-medium text-paper">Αρχική σελίδα</Link>
        <Link href="/en" className="inline-flex min-h-12 items-center rounded-full border border-ink/20 px-6 font-medium hover:border-pine hover:text-pine">Home page</Link>
      </div>
    </section>
  );
}
