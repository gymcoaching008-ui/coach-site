"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "./ui";

export type AthleteRow = {
  id: string;
  name: string;
  email: string;
  status: "registered" | "pending" | "active" | "expired";
  plan: string;
  ends: string;
  endsSoon: boolean;
  lastCheckIn: string;
};

type T = { search: string; all: string; name: string; status: string; plan: string; ends: string; lastCheckIn: string; none: string; empty: string };

export function AthleteTable({ lang, rows, t, statusLabels }: { lang: string; rows: AthleteRow[]; t: T; statusLabels: Record<AthleteRow["status"], string> }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | AthleteRow["status"]>("");
  const counts = useMemo(() => {
    const c: Record<string, number> = { "": rows.length };
    rows.forEach((r) => (c[r.status] = (c[r.status] ?? 0) + 1));
    return c;
  }, [rows]);

  const shown = rows.filter(
    (r) => (!status || r.status === status) && (!q || `${r.name} ${r.email}`.toLowerCase().includes(q.toLowerCase())),
  );
  const filters: ("" | AthleteRow["status"])[] = ["", "active", "pending", "registered", "expired"];

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div role="group" aria-label={t.status} className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f || "all"}
              type="button"
              aria-pressed={status === f}
              onClick={() => setStatus(f)}
              className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${
                status === f ? "border-pine bg-pine text-paper" : "border-line bg-white/70 hover:border-ink/40"
              }`}
            >
              {f ? statusLabels[f] : t.all} <span className="ml-1 opacity-70 tabular-nums">{counts[f] ?? 0}</span>
            </button>
          ))}
        </div>
        <label className="relative md:w-80">
          <span className="sr-only">{t.search}</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t.search}
            className="block w-full rounded-full border border-line bg-white px-4 py-2.5 outline-none focus:border-pine"
          />
        </label>
      </div>

      {/* Phones: one card per athlete, no sideways scrolling */}
      <ul className="mt-6 flex flex-col gap-3 md:hidden">
        {shown.map((r) => (
          <li key={r.id}>
            <Link href={`/${lang}/admin/athletes/${r.id}`} className="block rounded-2xl border border-line bg-white/70 p-4 transition-colors active:bg-white">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{r.name || r.email}</span>
                  <span className="block truncate text-sm text-mute">{r.email}</span>
                </span>
                <Badge tone={r.status}>{statusLabels[r.status]}</Badge>
              </span>
              <span className="mt-3 grid grid-cols-3 gap-2 text-sm">
                <span><span className="block text-mute">{t.plan}</span>{r.plan || t.none}</span>
                <span><span className="block text-mute">{t.ends}</span><span className={`tabular-nums ${r.endsSoon ? "text-danger" : ""}`}>{r.ends || t.none}</span></span>
                <span><span className="block text-mute">{t.lastCheckIn}</span><span className="tabular-nums">{r.lastCheckIn || t.none}</span></span>
              </span>
            </Link>
          </li>
        ))}
        {shown.length === 0 && <li className="py-6 text-mute">{t.empty}</li>}
      </ul>

      <div className="mt-6 hidden overflow-x-auto rounded-3xl border border-line bg-white/60 md:block">
        <table className="w-full min-w-[720px] text-left text-[0.95rem]">
          <thead className="border-b border-line text-sm text-mute">
            <tr>
              <th scope="col" className="px-5 py-3.5 font-normal">{t.name}</th>
              <th scope="col" className="px-5 py-3.5 font-normal">{t.status}</th>
              <th scope="col" className="px-5 py-3.5 font-normal">{t.plan}</th>
              <th scope="col" className="px-5 py-3.5 font-normal">{t.ends}</th>
              <th scope="col" className="px-5 py-3.5 font-normal">{t.lastCheckIn}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((r) => (
              <tr key={r.id} className="transition-colors hover:bg-white">
                <td className="px-5 py-3.5">
                  <Link href={`/${lang}/admin/athletes/${r.id}`} className="font-medium hover:text-pine">{r.name || r.email}</Link>
                  <span className="block text-sm text-mute">{r.email}</span>
                </td>
                <td className="px-5 py-3.5"><Badge tone={r.status}>{statusLabels[r.status]}</Badge></td>
                <td className="px-5 py-3.5">{r.plan || t.none}</td>
                <td className={`px-5 py-3.5 tabular-nums ${r.endsSoon ? "text-danger" : ""}`}>{r.ends || t.none}</td>
                <td className="px-5 py-3.5 tabular-nums">{r.lastCheckIn || t.none}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="px-5 py-8 text-mute">{t.empty}</p>}
      </div>
    </div>
  );
}
