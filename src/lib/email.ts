import { brand } from "@/content/site";

// Sends email through Resend (https://resend.com). Until RESEND_API_KEY and
// EMAIL_FROM are set, every send is skipped quietly, so nothing breaks while
// there is no domain yet.
//
//   RESEND_API_KEY  re_…               (Resend → API keys)
//   EMAIL_FROM      "Coach <hello@hisdomain.com>"  (an address on a domain verified in Resend)
//   COACH_EMAIL     where check-in alerts go (defaults to the site's contact email)
//   NEXT_PUBLIC_SITE_URL  https://… used for links in emails

export type Mail = { to: string; subject: string; heading: string; paragraphs: string[]; button?: { label: string; href: string } };

export const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "");

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** A plain, readable email in the site's colours. Text version included for every client. */
export function render(m: Mail) {
  const html = `<!doctype html><html><body style="margin:0;background:#f4f5f2;padding:32px 16px;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1f2420">
<table role="presentation" width="100%" style="max-width:520px;margin:0 auto;background:#ffffff;border:1px solid #d5d8d1;border-radius:20px">
<tr><td style="padding:32px 32px 8px;font-size:18px;font-weight:600;letter-spacing:-0.3px">${esc(brand.name)}</td></tr>
<tr><td style="padding:8px 32px 0;font-size:24px;font-weight:300;line-height:1.25;letter-spacing:-0.5px">${esc(m.heading)}</td></tr>
${m.paragraphs.map((p) => `<tr><td style="padding:14px 32px 0;font-size:16px;line-height:1.55;color:#3b413c;white-space:pre-line">${esc(p)}</td></tr>`).join("")}
${m.button ? `<tr><td style="padding:24px 32px 0"><a href="${esc(m.button.href)}" style="display:inline-block;background:#2e4a3c;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-size:15px">${esc(m.button.label)}</a></td></tr>` : ""}
<tr><td style="padding:28px 32px 32px;font-size:13px;color:#61675f">${esc(brand.email)}</td></tr>
</table></body></html>`;
  const text = [m.heading, "", ...m.paragraphs.flatMap((p) => [p, ""]), m.button ? `${m.button.label}: ${m.button.href}` : "", "", brand.email].join("\n").trim();
  return { html, text };
}

export async function sendEmail(m: Mail): Promise<{ sent: boolean; skipped?: boolean }> {
  if (!emailEnabled()) return { sent: false, skipped: true };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.to)) return { sent: false };
  const { html, text } = render(m);
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [m.to], subject: m.subject, html, text }),
    });
    if (!res.ok) console.error("email: Resend refused", res.status, await res.text().catch(() => ""));
    return { sent: res.ok };
  } catch (e) {
    console.error("email: send failed", e);
    return { sent: false };
  }
}
