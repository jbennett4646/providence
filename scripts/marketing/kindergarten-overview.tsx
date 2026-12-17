/*
 * Builds the Kindergarten Overview slides, in the style of the Grade Three Overview.
 *   npx tsx scripts/marketing/kindergarten-overview.tsx public/slides/kindergarten-overview.pdf
 */
import { Document, Text, View, renderToFile } from "@react-pdf/renderer";
import { C, Caps, Contact, Foot, Masthead, Row, Sans, Serif, Slide, px, third } from "./kit";

const courses: [string, string][] = [
  ["Phonics & Reading", "The sound of every letter, blended into short words: cat, sit, mop"],
  ["Read-Alouds & Narration", "Picture books, fables and folk tales, told back aloud"],
  ["Penmanship", "Print letters, each formed the right way from the start"],
  ["Arithmetic", "Counting to 100, numerals, patterns, shapes and comparing"],
  ["History & Geography", "My family, community and country; American symbols and holidays"],
  ["Science", "Nature study: the five senses, the seasons, plants and animals"],
  ["Bible & Christian Studies", "Bible stories in order, hymns and first Scripture verses"],
  ["Memory Work & Recitation", "Scripture, poems and songs, with a few in Latin"],
  ["Fine Arts", "Folk songs and basic drawing"],
  ["PE & Outdoor Time", "Daily movement, games and play outdoors"],
  ["Virtue Formation", "One virtue or pair of virtues each term"],
  ["Workshop", "Elective · duty and courtesy; watching, and handing over tools"],
  ["Hearth", "Elective · stirring and sorting, setting a table, first hand-sewing"],
];

const pace: [string, string][] = [["Arithmetic", "Week 12"], ["Science", "Week 9"], ["Penmanship", "Week 8"], ["Phonics & Reading", "Week 6"]];

const law: [string, string][] = [
  ["Reading", "Phonics & Reading · Read-Alouds · Memory Work"],
  ["Language Arts", "Narration · Penmanship"],
  ["Mathematics", "Arithmetic"], ["Social Studies", "History & Geography"], ["Science", "Science"],
];

const virtues: [string, string, string][] = [
  ["I", "Prudence", "Think before you act."],
  ["II", "Justice", "Give every person what he is owed. Be fair when no one is watching."],
  ["III", "Fortitude", "Do the right thing when it costs you. Keep going when it is hard."],
  ["IV", "Temperance", "Govern yourself. He conquers who conquers himself."],
  ["V", "Faith", "Trust God, and be someone others can trust."],
  ["VI", "Hope", "Expect good, and work toward it, even in a hard season."],
  ["VII", "Charity", "Love, and act on it. Put another’s good ahead of your own."],
];

const steps: [string, string, string][] = [
  ["I", "Letters and sounds", "Gives the sound of every letter, and blends short words: cat, sit, mop."],
  ["II", "Numbers", "Counts to 100, knows the numerals, compares amounts, and sees patterns and shapes."],
  ["III", "Hand and voice", "Forms the letters in print, and tells back a story that was read aloud."],
];

const deck = (
  <Document title="Kindergarten Overview" author="Providence Home Academy" language="en">
    <Slide bg={C.ink}>
      <Masthead />
      <View style={{ position: "absolute", left: px(72), top: px(164) }}>
        <Caps c={C.goldDark}>The plan for the year</Caps>
        <Serif s={67} lh={1.04} c={C.light} medium mt={18}>{"Kindergarten\nOverview"}</Serif>
        <Sans s={18} lh={1.5} c={C.lightMuted} w={460} mt={18}>What a kindergartener learns, and how the year runs.</Sans>
      </View>
      <Foot>
        <Sans s={14} c={C.lightMuted}>10 courses · 6 terms · 1½ to 2 hours a day</Sans>
        <Sans s={14} c={C.lightMuted}>Course manuals to come</Sans>
      </Foot>
    </Slide>

    <Slide bg={C.tan}>
      <Serif s={40.5} c={C.ink} medium>A Day at the Table</Serif>
      <Row gap={20} style={{ marginTop: px(22) }}>
        {([
          ["Every day · short sessions", C.green, "Short daily practice", "Phonics, penmanship, counting, Bible and memory work, 5 to 15 minutes each. It’s what keeps new skills from fading."],
          ["This week · your schedule", C.gold, "The week’s lessons", "Stories, nature study, songs, drawing and play. Any day, any order. Finish early, double up, or save one for Saturday."],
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
        <Sans s={14.5} c={C.light} w={490}>You read, your child tells it back, and what is learned by heart is recited. The whole school day takes one and a half to two hours.</Sans>
      </Row>
    </Slide>

    <Slide bg={C.ink} center>
      <Row gap={58} style={{ alignItems: "center" }}>
        <View style={{ width: px(339) }}>
          <Serif s={40.5} c={C.light} medium>Pacing by Subject</Serif>
          <Sans s={16.5} lh={1.5} c={C.lightMuted} mt={10}>Each subject moves at the speed the child actually learns. A quick start in one never hurries another.</Sans>
          <View style={{ borderWidth: 0.8, borderColor: C.goldDark, padding: px(17), marginTop: px(20) }}>
            <Caps s={13.5} c={C.goldDark}>Mastery, not seat time</Caps>
            <Sans s={14.5} c={C.light} mt={7}>Your child moves on in phonics or arithmetic when the skill is secure, not when the calendar says so.</Sans>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: C.panel, borderWidth: 0.7, borderColor: C.lineDark, paddingHorizontal: px(26), paddingVertical: px(24) }}>
          <Caps s={13.5} c={C.dim}>Example · a kindergartener in October</Caps>
          <View style={{ marginTop: px(10) }}>
            {pace.map(([a, b]) => (
              <Row key={a} style={{ justifyContent: "space-between", alignItems: "center", height: px(50), borderTopWidth: 0.6, borderTopColor: C.lineDark }}>
                <Serif s={21} c={C.light}>{a}</Serif>
                <Sans s={14.5} c={C.goldDark}>{b}</Sans>
              </Row>
            ))}
          </View>
          <Row style={{ justifyContent: "space-between", borderTopWidth: 0.6, borderTopColor: C.lineDark, paddingTop: px(13) }}>
            <Caps s={12} c={C.dim}>Kindergarten</Caps>
            <Caps s={12} c={C.dim}>Phonics sets the pace</Caps>
          </Row>
        </View>
      </Row>
    </Slide>

    <Slide bg={C.cream} top={38}>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <Serif s={40.5} c={C.ink} medium>Inside Kindergarten</Serif>
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>10 courses · 2 electives · 6 terms</Caps></View>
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
        <Sans s={14} c={C.ink}>No formal grammar, spelling or Latin this year. Virtue Formation runs through every course, and is never graded.</Sans>
      </View>
    </Slide>

    <Slide bg={C.ink} center>
      <Row gap={57} style={{ alignItems: "center" }}>
        <View style={{ width: px(320) }}>
          <Caps c={C.goldDark}>Georgia home study law</Caps>
          <Serif s={40.5} lh={1.03} c={C.light} medium mt={18}>{"School Age\nBegins at Six"}</Serif>
          <Sans s={16.5} lh={1.5} c={C.lightMuted} mt={14}>Georgia requires schooling from a child’s sixth birthday. Kindergarten already covers the same five subjects, so the habit is in place.</Sans>
          <View style={{ borderWidth: 0.8, borderColor: C.goldDark, padding: px(17), marginTop: px(20) }}>
            <Caps s={13.5} c={C.goldDark}>Turning six this year?</Caps>
            <Sans s={14.5} c={C.light} mt={7}>File a Declaration of Intent within 30 days of beginning home study. The state then asks for 180 days of four and a half hours.</Sans>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: C.panel, borderWidth: 0.7, borderColor: C.lineDark, paddingHorizontal: px(26), paddingTop: px(24), paddingBottom: px(18) }}>
          <Row style={{ justifyContent: "space-between", paddingBottom: px(12) }}>
            <Caps s={13} c={C.dim}>Georgia requires</Caps>
            <Caps s={13} c={C.dim}>Kindergarten course</Caps>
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
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>As put to a child</Caps></View>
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
      <Serif s={40.5} c={C.light} medium>Ready for Grade One</Serif>
      <Row gap={33} style={{ marginTop: px(36) }}>
        {steps.map(([n, t, b]) => (
          <View key={t} style={{ flex: 1, borderTopWidth: 0.7, borderTopColor: C.lineDark, paddingTop: px(17) }}>
            <Text style={{ fontFamily: "Garamond", fontSize: px(15), letterSpacing: px(2), color: C.goldDark }}>{n}</Text>
            <Serif s={24} c={C.light} mt={12}>{t}</Serif>
            <Sans s={14.5} lh={1.5} c={C.lightMuted} mt={7}>{b}</Sans>
          </View>
        ))}
      </Row>
      <Contact />
    </Slide>
  </Document>
);

const out = process.argv[2] ?? "public/slides/kindergarten-overview.pdf";
void renderToFile(deck, out).then(() => console.log(`Wrote ${out}`));
