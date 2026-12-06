import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// The preview card shown when statharas.com is shared on WhatsApp, Viber,
// Instagram, Facebook and so on. One per language.

export const alt = "Stathis Statharas · Online coaching";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const text = {
  el: { line: "Online καθοδήγηση προπόνησης και διατροφής", sub: "Πρόγραμμα για σένα · Εβδομαδιαίος έλεγχος · Ελληνικά & English" },
  en: { line: "Online training and nutrition coaching", sub: "A program made for you · Weekly check-ins · Greek & English" },
};

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const t = lang === "en" ? text.en : text.el;
  const fonts = join(process.cwd(), "src/assets/fonts");
  const [light, medium] = await Promise.all([readFile(join(fonts, "Commissioner-300.ttf")), readFile(join(fonts, "Commissioner-500.ttf"))]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f4f5f2", color: "#1f2420", padding: "72px 80px", fontFamily: "Commissioner" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: "#2e4a3c", color: "#f4f5f2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 500 }}>s</div>
          <div style={{ fontSize: 34, fontWeight: 500, letterSpacing: -1 }}>statharas.</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 76, fontWeight: 300, letterSpacing: -3, lineHeight: 1.05, maxWidth: 980 }}>{t.line}</div>
          <div style={{ fontSize: 28, color: "#61675f" }}>{t.sub}</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #d5d8d1", paddingTop: 26, fontSize: 26 }}>
          <span style={{ fontWeight: 500 }}>Stathis Statharas</span>
          <span style={{ color: "#2e4a3c" }}>statharas.com</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Commissioner", data: light, weight: 300, style: "normal" },
        { name: "Commissioner", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}
