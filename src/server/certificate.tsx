import "server-only";
import path from "node:path";
import { Document, Image, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { getCourseIndex } from "@/lib/content/load";
import { certifiedGrades, completionDate } from "@/lib/domain/certificate";
import { fmtLong, type DateKey } from "@/lib/domain/dates";
import { registerFonts } from "./pdf/fonts";
import type { Child } from "./state";

registerFonts();

const INK = "#1F1B15";
const GOLD = "#A87C3D";
const GREY = "#5E5648";
const RULE = "#C9BB9E";
const LOGO = path.join(process.cwd(), "assets", "logo", "stacked.png");

const requiredFor = (g: number) => getCourseIndex(g).filter((c) => !c.elective).map((c) => c.id);

/** The grades this child has a certificate for. */
export function childCertificates(child: Child): number[] {
  return certifiedGrades(child.enrollments, requiredFor);
}

/** The day printed on the certificate. */
export function certificateDate(
  child: Child,
  grade: number,
  records: { grade: number; doneOn: string }[],
  today: DateKey,
): string {
  return fmtLong(completionDate(grade, records, child.gates, today) as DateKey);
}

const s = StyleSheet.create({
  page: { padding: 30, backgroundColor: "#FFFFFF", fontFamily: "Garamond", color: INK },
  outer: { flex: 1, borderWidth: 2.5, borderColor: GOLD, padding: 6 },
  inner: { flex: 1, borderWidth: 0.75, borderColor: GOLD, alignItems: "center", justifyContent: "center", paddingHorizontal: 70 },
  logo: { width: 150, marginBottom: 18 },
  title: { fontSize: 40, fontWeight: 500, letterSpacing: 1, marginBottom: 14 },
  lead: { fontStyle: "italic", fontSize: 15, color: GREY, marginBottom: 10 },
  name: { fontSize: 36, paddingHorizontal: 40, paddingBottom: 4, borderBottomWidth: 0.75, borderBottomColor: RULE, marginBottom: 14 },
  body: { fontSize: 14.5, lineHeight: 1.5, textAlign: "center", maxWidth: 470 },
  grade: { fontWeight: 500, color: GOLD },
  date: { fontFamily: "Franklin", fontSize: 9, letterSpacing: 1.6, textTransform: "uppercase", color: GREY, marginTop: 26 },
});

export function CertificateDoc({ name, gradeWords, date }: { name: string; gradeWords: string; date: string }) {
  return (
    <Document title={`Certificate of Completion · ${name} · ${gradeWords}`} author="Providence Home Academy">
      <Page size="LETTER" orientation="landscape" style={s.page}>
        <View style={s.outer}>
          <View style={s.inner}>
            {/* eslint-disable-next-line jsx-a11y/alt-text -- react-pdf Image takes no alt */}
            <Image src={LOGO} style={s.logo} />
            <Text style={s.title}>Certificate of Completion</Text>
            <Text style={s.lead}>This certifies that</Text>
            <Text style={s.name}>{name}</Text>
            <Text style={s.body}>
              has completed every required course of <Text style={s.grade}>{gradeWords}</Text> in the classical course of
              study of Providence Home Academy.
            </Text>
            <Text style={s.date}>Completed {date}</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
