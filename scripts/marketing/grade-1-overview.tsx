/*
 * Builds the Grade One Overview slides, in the style of the Grade Three Overview.
 *   npx tsx scripts/marketing/grade-1-overview.tsx public/slides/grade-1-overview.pdf
 * Sizes are written in the design's own pixels (1000 wide) and scaled to a 720pt page.
 */
import type { ReactNode } from "react";
import path from "node:path";
import { Document, Font, Link, Page, Path, Svg, Text, View, renderToFile } from "@react-pdf/renderer";

const dir = path.join(process.cwd(), "assets/fonts");
Font.register({
  family: "Garamond",
  fonts: [
    { src: path.join(dir, "EBGaramond-Regular.ttf") },
    { src: path.join(dir, "EBGaramond-Medium.ttf"), fontWeight: 500 },
    { src: path.join(dir, "EBGaramond-Italic.ttf"), fontStyle: "italic" },
  ],
});
Font.register({ family: "Franklin", src: path.join(dir, "LibreFranklin-Regular.ttf") });
Font.registerHyphenationCallback((word) => [word]);

const px = (n: number) => n * 0.72;
const C = {
  ink: "#1f1c16", panel: "#26211b", cream: "#efe7d7", tan: "#e5dbc4", paper: "#fbf7ef", green: "#33503f",
  gold: "#a87532", goldDark: "#b3813f", goldSoft: "#d9b97c", muted: "#5d5545", light: "#f1e9d9", lightMuted: "#c9bfa9",
  dim: "#8f8571", line: "#cdbd9c", lineDark: "#4a4438",
};

type TP = { s: number; c: string; lh?: number; w?: number; mt?: number; align?: "right"; children: ReactNode };
const Serif = ({ s, c, lh = 1.15, w, mt = 0, medium, italic, children }: TP & { medium?: boolean; italic?: boolean }) => (
  <Text style={{ fontFamily: "Garamond", fontWeight: medium ? 500 : 400, fontStyle: italic ? "italic" : "normal", fontSize: px(s), color: c, lineHeight: lh, marginTop: px(mt - s * 0.14), marginBottom: px(s * 0.16), width: w && px(w) }}>{children}</Text>
);
const Sans = ({ s, c, lh = 1.45, w, mt = 0, align, children }: TP) => (
  <Text style={{ fontFamily: "Franklin", fontSize: px(s), color: c, lineHeight: lh, marginTop: px(mt), width: w && px(w), textAlign: align }}>{children}</Text>
);
const Caps = ({ s = 14, c, mt = 0, children }: { s?: number; c: string; mt?: number; children: string }) => (
  <Text style={{ fontFamily: "Franklin", fontSize: px(s), letterSpacing: px(s * 0.17), color: c, marginTop: px(mt) }}>{children.toUpperCase()}</Text>
);
const Slide = ({ bg, top = 58, center, children }: { bg: string; top?: number; center?: boolean; children: ReactNode }) => (
  <Page size={[720, 404.64]} style={{ backgroundColor: bg, paddingHorizontal: px(72), paddingTop: center ? 0 : px(top), justifyContent: center ? "center" : "flex-start" }}>{children}</Page>
);
const Row = ({ gap = 0, style, children }: { gap?: number; style?: object; children: ReactNode }) => (
  <View style={{ flexDirection: "row", gap: px(gap), ...style }}>{children}</View>
);
const Foot = ({ children }: { children: ReactNode }) => (
  <View style={{ position: "absolute", left: px(72), right: px(72), top: px(483), borderTopWidth: 0.6, borderTopColor: C.lineDark, paddingTop: px(15), flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>{children}</View>
);

const courses: [string, string][] = [
  ["Phonics & Reading", "Letter sounds blended into words, from sh and ch to two-syllable words"],
  ["Literature", "Read-alouds of the ancient world, from Egypt to Rome"],
  ["Grammar & Composition", "Complete spoken sentences, and fables retold aloud"],
  ["Spelling", "One short rule a week, following phonics"],
  ["Penmanship", "Print letters, then copying lines of Scripture and poetry"],
  ["Arithmetic", "Addition and subtraction facts to 20, tens and ones"],
  ["History & Geography", "Egypt, the Near East, Greece and Rome, to AD 400"],
  ["Science", "Animals, the human body and plants, with a nature journal"],
  ["Bible & Christian Studies", "Creation to the early Church, read from Scripture"],
  ["Memory Work & Recitation", "Scripture, poems and hymns, with a Recitation Day each term"],
  ["Fine Arts", "Verdi to Saint Ambrose; Egyptian tombs to Roman mosaics"],
  ["Physical Education", "Running, jumping, throwing, old games and a field day"],
  ["Virtue Formation", "One virtue or pair of virtues each term"],
];

const pace: [string, string][] = [["Arithmetic", "Grade 1 · Week 14"], ["History & Geography", "Grade 1 · Week 9"], ["Science", "Grade 1 · Week 9"], ["Phonics & Reading", "Grade 1 · Week 6"]];

const law: [string, string][] = [
  ["Reading", "Phonics & Reading · Literature · Memory Work & Recitation"],
  ["Language Arts", "Grammar & Composition · Spelling · Penmanship"],
  ["Mathematics", "Arithmetic"], ["Social Studies", "History & Geography"], ["Science", "Science"],
];

const virtues: [string, string, string][] = [
  ["I", "Prudence", "Each evening, lay out tomorrow’s clothes and say one thing to do tomorrow."],
  ["II", "Justice", "Do a small job for someone in the family, without being asked."],
  ["III", "Fortitude", "Dress and make the bed before breakfast, even on cold mornings."],
  ["IV", "Temperance", "Put one thing away before taking out the next."],
  ["V", "Faith", "A short prayer, said by the child each day."],
  ["VI", "Hope", "Once a week, one hope said aloud and written down."],
  ["VII", "Charity", "One quiet kindness each day, and a family service project."],
];

const steps: [string, string, string][] = [
  ["I", "Set your start date", "The calendar lays out 36 weeks from the day you begin. Add breaks as you know them."],
  ["II", "Place each subject", "Look over the terms of each course, and begin where your child is ready."],
  ["III", "File your declaration", "In Georgia, we prepare the Declaration of Intent. You sign and file it within 30 days of starting."],
];

const third = (1000 - 144 - 66) / 3;

const deck = (
  <Document title="Grade One Overview" author="Providence Home Academy" language="en">
    <Slide bg={C.ink}>
      <Row gap={10} style={{ alignItems: "center" }}>
        <Svg viewBox="0 0 28 32" style={{ width: px(28), height: px(32) }}>
          <Path d="M1 1H27V19C27 25 20 29 14 31C8 29 1 25 1 19Z M14 7V23 M6.5 14.5H21.5" stroke={C.goldDark} strokeWidth={1.1} fill="none" />
        </Svg>
        <Text style={{ fontFamily: "Garamond", fontSize: px(19), letterSpacing: px(2), color: C.goldDark }}>PROVIDENCE HOME ACADEMY</Text>
      </Row>
      <View style={{ position: "absolute", left: px(72), top: px(164) }}>
        <Caps c={C.goldDark}>For enrolled families</Caps>
        <Serif s={67} lh={1.04} c={C.light} medium mt={18}>{"Grade One\nOverview"}</Serif>
        <Sans s={18} lh={1.5} c={C.lightMuted} w={460} mt={18}>What your first grader will learn this year, and how the year runs.</Sans>
      </View>
      <Foot>
        <Sans s={14} c={C.lightMuted}>13 courses · 6 terms · 36 weeks</Sans>
        <Sans s={14} c={C.lightMuted}>School year 2026–27</Sans>
      </Foot>
    </Slide>

    <Slide bg={C.tan}>
      <Serif s={40.5} c={C.ink} medium>A Day at the Table</Serif>
      <Row gap={20} style={{ marginTop: px(22) }}>
        {([
          ["Every day · about an hour", C.green, "Short daily practice", "Phonics, spelling, penmanship, number facts, Bible and memory work, 5 to 20 minutes each. It’s what keeps new skills from fading."],
          ["This week · your schedule", C.gold, "The week’s lessons", "Stories, history, science, art and the rest, read aloud and told back. Any day, any order. Finish early, double up, or save one for Saturday."],
        ] as const).map(([k, c, t, b]) => (
          <View key={t} style={{ flex: 1, backgroundColor: C.paper, borderWidth: 0.7, borderColor: C.line, padding: px(28), height: px(194) }}>
            <Caps c={c}>{k}</Caps>
            <Serif s={25} c={C.ink} mt={12}>{t}</Serif>
            <Sans s={15.5} c={C.muted} mt={7}>{b}</Sans>
          </View>
        ))}
      </Row>
      <Row gap={26} style={{ marginTop: px(21), backgroundColor: C.green, paddingHorizontal: px(28), height: px(82), alignItems: "center" }}>
        <View style={{ width: px(268) }}>
          <Caps c={C.goldSoft}>At the table, aloud</Caps>
          <Serif s={22.5} c={C.light} mt={5}>Read, tell back, recite.</Serif>
        </View>
        <Sans s={14.5} c={C.light} w={490}>You read, your child tells it back, and what is learned by heart is recited. Print the year plan once and each term’s manual as you reach it.</Sans>
      </Row>
    </Slide>

    <Slide bg={C.ink} center>
      <Row gap={58} style={{ alignItems: "center" }}>
        <View style={{ width: px(339) }}>
          <Serif s={40.5} c={C.light} medium>Pacing by Subject</Serif>
          <Sans s={16.5} lh={1.5} c={C.lightMuted} mt={10}>Each subject moves at the speed the child actually learns. The grade is set by the slowest required subject, and every position is shown.</Sans>
          <View style={{ borderWidth: 0.8, borderColor: C.goldDark, padding: px(17), marginTop: px(20) }}>
            <Caps s={13.5} c={C.goldDark}>The records keep themselves</Caps>
            <Sans s={14.5} c={C.light} mt={7}>Attendance, hours and progress reports build as you teach. Mastery and completion, never an inflated grade.</Sans>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: C.panel, borderWidth: 0.7, borderColor: C.lineDark, paddingHorizontal: px(26), paddingVertical: px(24) }}>
          <Caps s={13.5} c={C.dim}>Example · a first-grader in October</Caps>
          <View style={{ marginTop: px(10) }}>
            {pace.map(([a, b]) => (
              <Row key={a} style={{ justifyContent: "space-between", alignItems: "center", height: px(50), borderTopWidth: 0.6, borderTopColor: C.lineDark }}>
                <Serif s={21} c={C.light}>{a}</Serif>
                <Sans s={14.5} c={C.goldDark}>{b}</Sans>
              </Row>
            ))}
          </View>
          <Row style={{ justifyContent: "space-between", borderTopWidth: 0.6, borderTopColor: C.lineDark, paddingTop: px(13) }}>
            <Caps s={12} c={C.dim}>Grade 1 in progress</Caps>
            <Caps s={12} c={C.dim}>Phonics sets the pace</Caps>
          </Row>
        </View>
      </Row>
    </Slide>

    <Slide bg={C.cream} top={38}>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <Serif s={40.5} c={C.ink} medium>Inside Grade One</Serif>
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>13 courses · 6 terms · 36 weeks</Caps></View>
      </Row>
      <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: px(33), marginTop: px(13) }}>
        {courses.map(([t, b]) => (
          <View key={t} style={{ width: px(third - 0.5), height: px(77.5), borderTopWidth: 0.6, borderTopColor: C.line, paddingTop: px(8) }}>
            <Serif s={19.5} c={C.ink}>{t}</Serif>
            <Sans s={13} lh={1.36} c={C.muted} mt={1}>{b}</Sans>
          </View>
        ))}
      </View>
      <View style={{ position: "absolute", left: px(72), right: px(72), top: px(501), borderTopWidth: 0.9, borderTopColor: C.ink, paddingTop: px(11) }}>
        <Sans s={14} c={C.ink}>Each course: a year plan and six term manuals, with short scripts to read aloud. Workshop and Hearth electives begin in Grade Two.</Sans>
      </View>
    </Slide>

    <Slide bg={C.ink} center>
      <Row gap={57} style={{ alignItems: "center" }}>
        <View style={{ width: px(320) }}>
          <Caps c={C.goldDark}>Georgia home study law</Caps>
          <Serif s={40.5} lh={1.03} c={C.light} medium mt={18}>{"Every Required\nSubject, Covered"}</Serif>
          <Sans s={16.5} lh={1.5} c={C.lightMuted} mt={14}>{"Grade One is mapped to O.C.G.A. § 20‑2‑690. The records track 180 school days of four and a half hours.".replace(/‑/g, "-")}</Sans>
          <View style={{ borderWidth: 0.8, borderColor: C.goldDark, padding: px(17), marginTop: px(20) }}>
            <Caps s={13.5} c={C.goldDark}>We prepare the paperwork</Caps>
            <Sans s={14.5} c={C.light} mt={7}>Your Declaration of Intent and annual progress report, filled in. You sign and file.</Sans>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: C.panel, borderWidth: 0.7, borderColor: C.lineDark, paddingHorizontal: px(26), paddingTop: px(24), paddingBottom: px(18) }}>
          <Row style={{ justifyContent: "space-between", paddingBottom: px(12) }}>
            <Caps s={13} c={C.dim}>Georgia requires</Caps>
            <Caps s={13} c={C.dim}>Grade One course</Caps>
          </Row>
          {law.map(([a, b]) => (
            <Row key={a} style={{ justifyContent: "space-between", alignItems: "flex-start", paddingVertical: px(13), borderTopWidth: 0.6, borderTopColor: C.lineDark }}>
              <Serif s={20.5} c={C.light}>{a}</Serif>
              <Sans s={14.5} lh={1.4} c={C.goldDark} w={262} mt={3} align="right">{b}</Sans>
            </Row>
          ))}
          <View style={{ borderTopWidth: 0.6, borderTopColor: C.lineDark, paddingTop: px(12) }}>
            <Sans s={13} c={C.dim}>Bible, Fine Arts, PE and Virtue Formation go beyond the requirement.</Sans>
          </View>
        </View>
      </Row>
    </Slide>

    <Slide bg={C.tan} top={52}>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <Serif s={40.5} c={C.ink} medium>The Seven Virtues</Serif>
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>A habit for each</Caps></View>
      </Row>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: px(20), borderTopWidth: 0.7, borderLeftWidth: 0.7, borderColor: C.line }}>
        {virtues.map(([n, t, b]) => (
          <View key={t} style={{ width: "25%", height: px(197), backgroundColor: C.cream, borderRightWidth: 0.7, borderBottomWidth: 0.7, borderColor: C.line, padding: px(16) }}>
            <Text style={{ fontFamily: "Garamond", fontSize: px(13.5), letterSpacing: px(2), color: C.gold }}>{n}</Text>
            <Serif s={21.5} c={C.ink} mt={7}>{t}</Serif>
            <Sans s={13.5} lh={1.4} c={C.muted} mt={4}>{b}</Sans>
          </View>
        ))}
        <View style={{ width: "25%", height: px(197), backgroundColor: C.ink, padding: px(16), justifyContent: "flex-end" }}>
          <Serif s={19} lh={1.25} c={C.light} italic>Character is formed on purpose or by accident.</Serif>
        </View>
      </View>
    </Slide>

    <Slide bg={C.ink}>
      <Serif s={40.5} c={C.light} medium>Your First Week</Serif>
      <Row gap={33} style={{ marginTop: px(36) }}>
        {steps.map(([n, t, b]) => (
          <View key={t} style={{ flex: 1, borderTopWidth: 0.7, borderTopColor: C.lineDark, paddingTop: px(17) }}>
            <Text style={{ fontFamily: "Garamond", fontSize: px(15), letterSpacing: px(2), color: C.goldDark }}>{n}</Text>
            <Serif s={24} c={C.light} mt={12}>{t}</Serif>
            <Sans s={14.5} lh={1.5} c={C.lightMuted} mt={7}>{b}</Sans>
          </View>
        ))}
      </Row>
      <Foot>
        <Text style={{ fontFamily: "Garamond", fontSize: px(15), letterSpacing: px(1.7), color: C.goldDark }}>PROVIDENCE HOME ACADEMY</Text>
        <Text style={{ fontFamily: "Franklin", fontSize: px(14.5), color: C.light }}>
          <Link src="https://providence-home.academy" style={{ color: C.light, textDecoration: "none" }}>providence-home.academy</Link> · Josh Bennett ·{" "}
          <Link src="mailto:josh@joshwbennett.com" style={{ color: C.light, textDecoration: "none" }}>josh@joshwbennett.com</Link> · 678-544-7328
        </Text>
      </Foot>
    </Slide>
  </Document>
);

const out = process.argv[2] ?? "public/slides/grade-1-overview.pdf";
void renderToFile(deck, out).then(() => console.log(`Wrote ${out}`));
