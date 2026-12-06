// Small building blocks shared by the coach pages.

export function Panel({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-line bg-white/60 p-6 md:p-7">
      <h2 className="flex items-baseline justify-between gap-4 text-lg font-medium">
        {title}
        {count !== undefined && <span className="text-sm font-normal text-mute tabular-nums">{count}</span>}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const tones: Record<string, string> = {
  active: "bg-[#e3eee6] text-pine",
  pending: "bg-[#f6ecdf] text-[#6b4a26]",
  registered: "bg-paper-deep text-mute-deep",
  expired: "bg-[#f3e4e0] text-danger-deep",
  new: "bg-[#f6ecdf] text-[#6b4a26]",
  contacted: "bg-[#e6ecf3] text-[#2b4766]",
  client: "bg-[#e3eee6] text-pine",
  declined: "bg-paper-deep text-mute-deep",
};

export function Badge({ tone, children }: { tone: string; children: React.ReactNode }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${tones[tone] ?? tones.registered}`}>{children}</span>;
}

export const field =
  "block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[0.98rem] outline-none transition-colors focus:border-pine";

export const label = "mb-1.5 block text-sm font-medium";
