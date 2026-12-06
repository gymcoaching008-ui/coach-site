import path from "node:path";
import { Document, Font, Link, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import type { Dictionary } from "@/app/[lang]/dictionaries";
import { hasNutrition, hasSupplements, hasTargets, hasTraining, type Program } from "@/content/program";
import { brand } from "@/content/site";

// The program as a designed A4 PDF. White page (it may be printed), the site's
// pine green for structure, Commissioner for both Greek and English.

const fonts = path.join(process.cwd(), "src/assets/fonts");
Font.register({
  family: "Commissioner",
  fonts: [
    { src: path.join(fonts, "Commissioner-300.ttf"), fontWeight: 300 },
    { src: path.join(fonts, "Commissioner-400.ttf"), fontWeight: 400 },
    { src: path.join(fonts, "Commissioner-500.ttf"), fontWeight: 500 },
  ],
});
// Keep words whole: the default hyphenation is English-only and breaks Greek oddly.
Font.registerHyphenationCallback((word) => [word]);

const ink = "#1f2420";
const mute = "#61675f";
const line = "#d5d8d1";
const pine = "#2e4a3c";
const soft = "#f4f5f2";

const s = StyleSheet.create({
  page: { fontFamily: "Commissioner", fontSize: 10, color: ink, paddingTop: 48, paddingBottom: 60, paddingHorizontal: 48, lineHeight: 1.45 },
  brand: { fontSize: 13, fontWeight: 500, letterSpacing: -0.3 },
  title: { fontSize: 28, fontWeight: 300, letterSpacing: -0.8, marginTop: 28, lineHeight: 1.1 },
  sub: { color: mute, marginTop: 6 },
  rule: { height: 2, backgroundColor: pine, width: 36, marginTop: 18, marginBottom: 6 },
  h2: { fontSize: 16, fontWeight: 400, marginTop: 26, marginBottom: 10, letterSpacing: -0.3 },
  dayHead: { flexDirection: "row", alignItems: "baseline", marginTop: 12, marginBottom: 4 },
  dayNum: { fontSize: 9, color: "#ffffff", backgroundColor: pine, borderRadius: 9, width: 18, height: 18, textAlign: "center", paddingTop: 3, marginRight: 8 },
  dayTitle: { fontSize: 12, fontWeight: 500 },
  row: { flexDirection: "row", borderTopWidth: 0.6, borderTopColor: line, paddingVertical: 7 },
  rowLast: { borderBottomWidth: 0.6, borderBottomColor: line },
  exName: { fontWeight: 500, fontSize: 10.5 },
  exMeta: { color: mute, fontSize: 9, marginTop: 2 },
  dose: { width: 90, textAlign: "right", fontSize: 10.5 },
  rest: { color: mute, fontSize: 9, textAlign: "right" },
  chipRow: { flexDirection: "row", marginTop: 3 },
  chip: { fontSize: 8.5, color: mute, backgroundColor: soft, borderRadius: 6, paddingVertical: 1.5, paddingHorizontal: 6, marginRight: 4 },
  link: { color: pine, fontSize: 9, marginTop: 2, textDecoration: "none" },
  note: { color: mute, marginTop: 6 },
  body: { marginTop: 8 },
  targets: { flexDirection: "row", borderWidth: 0.6, borderColor: line, borderRadius: 8, marginBottom: 6 },
  target: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderLeftWidth: 0.6, borderLeftColor: line },
  targetFirst: { borderLeftWidth: 0 },
  tLabel: { fontSize: 8.5, color: mute },
  tValue: { fontSize: 18, fontWeight: 300, marginTop: 1 },
  meals: { flexDirection: "row", flexWrap: "wrap", marginTop: 6 },
  meal: { width: "50%", paddingRight: 14, marginTop: 8 },
  footerLeft: { position: "absolute", bottom: 28, left: 48, fontSize: 8.5, color: mute },
});

export function ProgramPdf({ lang, d, program, name, updated }: { lang: string; d: Dictionary; program: Program; name: string; updated: string }) {
  const v = d.programView;
  return (
    <Document title={v.pdfFor.replace("{name}", name)} author={brand.name} language={lang}>
      <Page size="A4" style={s.page}>
        <Text style={s.footerLeft} fixed>{`${brand.name}  ${brand.email}`}</Text>
        <Text style={s.brand}>{brand.name}</Text>
        <Text style={s.title}>{v.pdfFor.replace("{name}", name)}</Text>
        <Text style={s.sub}>{v.pdfUpdated.replace("{date}", updated)}</Text>
        <View style={s.rule} />

        {hasTraining(program) && (
          <View>
            <Text style={s.h2} minPresenceAhead={90}>{d.app.training}</Text>
            {program.training.days.map((day, i) => (
              <View key={i} wrap={day.exercises.length > 6} style={{ marginBottom: 10 }}>
                <View style={s.dayHead}>
                  <Text style={s.dayNum}>{i + 1}</Text>
                  <Text style={s.dayTitle}>{day.title || v.day.replace("{n}", String(i + 1))}</Text>
                </View>
                {day.exercises.map((ex, j) => (
                  <View key={j} style={j === day.exercises.length - 1 ? [s.row, s.rowLast] : s.row} wrap={false}>
                    <View style={{ flex: 1, paddingRight: 12 }}>
                      <Text style={s.exName}>{ex.name}</Text>
                      {(ex.tempo || ex.rpe) && (
                        <View style={s.chipRow}>
                          {ex.tempo ? <Text style={s.chip}>{`${v.tempo} ${ex.tempo}`}</Text> : null}
                          {ex.rpe ? <Text style={s.chip}>{`${v.rpe} ${ex.rpe}`}</Text> : null}
                        </View>
                      )}
                      {ex.progression ? <Text style={s.exMeta}>{`${v.progression}: ${ex.progression}`}</Text> : null}
                      {ex.notes ? <Text style={s.exMeta}>{ex.notes}</Text> : null}
                      {ex.video ? <Link src={ex.video} style={s.link}>{v.watch}</Link> : null}
                    </View>
                    <View>
                      <Text style={s.dose}>{ex.sets && ex.reps ? `${ex.sets} × ${ex.reps}` : ex.sets || ex.reps}</Text>
                      {ex.rest ? <Text style={s.rest}>{`${v.rest} ${ex.rest}`}</Text> : null}
                    </View>
                  </View>
                ))}
                {day.notes ? <Text style={s.note}>{day.notes}</Text> : null}
              </View>
            ))}
            {program.training.text ? <Text style={s.body}>{program.training.text}</Text> : null}
          </View>
        )}

        {hasNutrition(program) && (
          <View>
            <Text style={s.h2} minPresenceAhead={90}>{d.app.nutrition}</Text>
            {hasTargets(program) && (
              <View style={s.targets} wrap={false}>
                {(["kcal", "protein", "carbs", "fat"] as const).map((k, i) => (
                  <View key={k} style={i === 0 ? [s.target, s.targetFirst] : s.target}>
                    <Text style={s.tLabel}>{v[k]}</Text>
                    <Text style={s.tValue}>{program.nutrition.targets[k] ? `${program.nutrition.targets[k]}${k === "kcal" ? "" : " g"}` : "—"}</Text>
                  </View>
                ))}
              </View>
            )}
            {program.nutrition.meals.length > 0 && (
              <View style={s.meals}>
                {program.nutrition.meals.map((m, i) => (
                  <View key={i} style={s.meal} wrap={false}>
                    <Text style={{ fontWeight: 500 }}>{m.name}</Text>
                    <Text style={{ color: mute, marginTop: 2 }}>{m.items}</Text>
                  </View>
                ))}
              </View>
            )}
            {program.nutrition.text ? <Text style={s.body}>{program.nutrition.text}</Text> : null}
          </View>
        )}

        {hasSupplements(program) && (
          <View>
            <Text style={s.h2} minPresenceAhead={90}>{d.app.supplements}</Text>
            {program.supplements.items.map((it, i) => (
              <View key={i} style={i === program.supplements.items.length - 1 ? [s.row, s.rowLast] : s.row}>
                <Text style={{ flex: 1, fontWeight: 500 }}>
                  {it.name}
                  {it.dose ? <Text style={{ fontWeight: 400, color: mute }}>{`  ${it.dose}`}</Text> : null}
                </Text>
                {it.timing ? <Text style={{ color: mute }}>{it.timing}</Text> : null}
              </View>
            ))}
            {program.supplements.text ? <Text style={s.body}>{program.supplements.text}</Text> : null}
          </View>
        )}

      </Page>
    </Document>
  );
}

/** Stamps "1 / 3" in the bottom-right corner of each page. (react-pdf's own
 * `render` page numbers don't run inside the Next.js server build.) */
export async function addPageNumbers(pdf: Uint8Array): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const doc = await PDFDocument.load(pdf);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((page, i) => {
    const label = `${i + 1} / ${pages.length}`;
    const size = 8.5;
    const width = font.widthOfTextAtSize(label, size);
    // Matches the footer: 48pt side margin, baseline about 28pt from the bottom.
    page.drawText(label, { x: page.getWidth() - 48 - width, y: 30, size, font, color: rgb(0x61 / 255, 0x67 / 255, 0x5f / 255) });
  });
  return doc.save();
}
