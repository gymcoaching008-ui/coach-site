// Quiet placeholder blocks shown while a page fetches its data, shaped like
// the page that is coming, so the screen doesn't jump. Screen readers hear
// the label once; the blocks themselves are hidden from them.

const bar = "animate-pulse rounded-full bg-paper-deep motion-reduce:animate-none";
const box = "animate-pulse rounded-3xl bg-paper-deep motion-reduce:animate-none";

export function Skeleton({ label, variant = "list" }: { label: string; variant?: "list" | "cards" | "form" | "profile" }) {
  return (
    <div role="status" aria-live="polite" className="py-2">
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="flex flex-col gap-6">
        <div className={`${bar} h-9 w-56 md:h-11 md:w-72`} />
        {variant === "cards" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <div key={i} className={`${box} h-28`} />)}
          </div>
        )}
        {variant === "profile" && (
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map((i) => <div key={i} className={`${bar} h-9 w-24`} />)}
          </div>
        )}
        {variant === "form" ? (
          <div className="flex max-w-[640px] flex-col gap-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className={`${bar} h-4 w-32`} />
                <div className={`${box} h-12 rounded-2xl`} />
              </div>
            ))}
            <div className={`${bar} h-12 w-40`} />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className={`${box} h-16 rounded-2xl`} style={{ opacity: 1 - i * 0.15 }} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
