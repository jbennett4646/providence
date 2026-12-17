/*
 * Builds the Books & Reading slides, in the style of the grade overviews.
 *   npx tsx scripts/marketing/books-and-reading.tsx public/slides/books-and-reading.pdf
 * Shelf counts come from content/texts/index.json, so rebuild after adding texts.
 */
import { readFileSync } from "node:fs";
import { Document, Text, View, renderToFile } from "@react-pdf/renderer";
import { C, Caps, Contact, Foot, Masthead, Row, Sans, Serif, Slide, px } from "./kit";

const texts = JSON.parse(readFileSync("content/texts/index.json", "utf8")) as { shelf: string }[];
const count = (shelf: string) => texts.filter((t) => t.shelf === shelf).length;

const shelves: [string, string][] = [
  ["Stories and fables", "Aesop, Fifty Famous Stories Retold, Viking Tales, The Children’s Homer"],
  ["Poems and songs", "The year’s poems for reading aloud and learning by heart"],
  ["Hymns and carols", "The hymns sung in Bible and Fine Arts, with the words to sing"],
  ["History and biography", "A Child’s History of the World, The Story of the Greeks"],
  ["Nature and science", "The Burgess Animal and Bird Books, The Story-Book of Science"],
  ["The ancient writers", "Homer, Herodotus, Plutarch, Livy, Caesar, in English"],
  ["Scripture and the early Church", "Old and New Testaments, Augustine’s Confessions"],
  ["Speeches and documents", "The Gettysburg Address, and lines from the Declaration"],
];
if (shelves.reduce((n, [s]) => n + count(s), 0) !== texts.length) throw new Error("A shelf is missing from the slide.");

const buy: [string, string][] = [
  ["Grade One", "D’Aulaires’ Book of Greek Myths"],
  ["Grade Two", "D’Aulaires’ Book of Norse Myths · King Arthur and His Knights of the Round Table and The Adventures of Robin Hood, both by Roger Lancelyn Green"],
  ["Grade Three", "Benjamin Franklin, George Washington and Abraham Lincoln, all by the d’Aulaires · American Tall Tales, by Mary Pope Osborne"],
  ["Grade Four", "Farmer Boy · Rascal · Charlotte’s Web · The Trumpet of the Swan"],
  ["Grade Five", "The Golden Goblet · The Bronze Bow · The Eagle of the Ninth"],
];

const choose: [string, string, string][] = [
  ["I", "Host it", "If a book’s copyright has expired, we put the full text on the site, to read on screen or print at home."],
  ["II", "Swap it", "If it can’t be hosted, we look for an older book that does the same job just as well."],
  ["III", "Keep it", "If the newer book is clearly the better one for the child, we keep it, and choose titles that are easy to find."],
];

const borrow: [string, string][] = [["Picture books", "Grades 1 and 2"], ["Easy readers", "Grades 1 and 2"], ["Science readers", "Grades 1 to 3"], ["Chapter books", "Grades 3 to 5"]];

const steps: [string, string, string][] = [
  ["I", "Open the manual", "Each Literature plan lists the year’s books, term by term."],
  ["II", "Read what’s hosted", "Sign in and open Texts. Print the ones you’d like on paper."],
  ["III", "Reserve the rest", "Ask your library a few weeks before each term, and buy the few you’ll use longest."],
];

const Columns = ({ items, dark }: { items: [string, string, string][]; dark?: boolean }) => (
  <Row gap={33} style={{ marginTop: px(36) }}>
    {items.map(([n, t, b]) => (
      <View key={t} style={{ flex: 1, borderTopWidth: 0.7, borderTopColor: dark ? C.lineDark : C.line, paddingTop: px(17) }}>
        <Text style={{ fontFamily: "Garamond", fontSize: px(15), letterSpacing: px(2), color: dark ? C.goldDark : C.gold }}>{n}</Text>
        <Serif s={24} c={dark ? C.light : C.ink} mt={12}>{t}</Serif>
        <Sans s={15} lh={1.5} c={dark ? C.lightMuted : C.muted} mt={7}>{b}</Sans>
      </View>
    ))}
  </Row>
);

const deck = (
  <Document title="Books & Reading" author="Providence Home Academy" language="en">
    <Slide bg={C.ink}>
      <Masthead />
      <View style={{ position: "absolute", left: px(72), top: px(164) }}>
        <Caps c={C.goldDark}>What we provide, what to buy, what to borrow</Caps>
        <Serif s={67} lh={1.04} c={C.light} medium mt={18}>{"Books\n& Reading"}</Serif>
        <Sans s={18} lh={1.5} c={C.lightMuted} w={460} mt={18}>Real books, not textbooks.</Sans>
      </View>
      <Foot>
        <Sans s={14} c={C.lightMuted}>Grades One to Five</Sans>
        <Sans s={14} c={C.lightMuted}>School year 2026–27</Sans>
      </Foot>
    </Slide>

    <Slide bg={C.tan}>
      <Serif s={40.5} c={C.ink} medium>No Textbooks to Buy</Serif>
      <Row gap={20} style={{ marginTop: px(22) }}>
        {([
          ["In the manuals", C.green, "The lessons themselves", "Each course has a year plan and six term manuals, with the lessons, short scripts, practice and poems already in them."],
          ["On the site", C.gold, "The older books, hosted", `${texts.length} classic texts, from Aesop to Augustine, to read on screen or print at home. They come with your account.`],
        ] as const).map(([k, c, t, b]) => (
          <View key={t} style={{ flex: 1, backgroundColor: C.paper, borderWidth: 0.7, borderColor: C.line, padding: px(28), height: px(194) }}>
            <Caps c={c}>{k}</Caps>
            <Serif s={25} c={C.ink} mt={12}>{t}</Serif>
            <Sans s={15.5} c={C.muted} mt={7}>{b}</Sans>
          </View>
        ))}
      </Row>
      <Row gap={26} style={{ marginTop: px(21), backgroundColor: C.green, paddingHorizontal: px(28), height: px(82), alignItems: "center" }}>
        <View style={{ width: px(290) }}>
          <Caps c={C.goldSoft}>Arithmetic and Latin too</Caps>
          <Serif s={22.5} c={C.light} mt={5}>No separate textbook.</Serif>
        </View>
        <Sans s={14.5} c={C.light} w={468}>Word lists, exercises and practice sets are in the manuals. What’s left to find is a short list of good children’s books.</Sans>
      </Row>
    </Slide>

    <Slide bg={C.tan} top={52}>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <Serif s={40.5} c={C.ink} medium>Hosted for You</Serif>
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>{`${texts.length} texts · read or print`}</Caps></View>
      </Row>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: px(20), borderTopWidth: 0.7, borderLeftWidth: 0.7, borderColor: C.line }}>
        {shelves.map(([t, b]) => (
          <View key={t} style={{ width: "25%", height: px(197), backgroundColor: C.cream, borderRightWidth: 0.7, borderBottomWidth: 0.7, borderColor: C.line, padding: px(16) }}>
            <Serif s={30} c={C.gold}>{String(count(t))}</Serif>
            <Serif s={21} lh={1.08} c={C.ink} mt={5}>{t}</Serif>
            <Sans s={13.5} lh={1.4} c={C.muted} mt={4}>{b}</Sans>
          </View>
        ))}
      </View>
    </Slide>

    <Slide bg={C.cream}>
      <Serif s={40.5} c={C.ink} medium>How We Choose</Serif>
      <Sans s={17} c={C.muted} mt={4}>Every reading goes through the same three steps, in order.</Sans>
      <Columns items={choose} />
      <View style={{ position: "absolute", left: px(72), right: px(72), top: px(440), borderTopWidth: 0.9, borderTopColor: C.ink, paddingTop: px(18) }}>
        <Serif s={23} c={C.ink} italic>Books are read as their authors wrote them.</Serif>
      </View>
    </Slide>

    <Slide bg={C.cream} top={46}>
      <Row style={{ justifyContent: "space-between", alignItems: "flex-end" }}>
        <Serif s={40.5} c={C.ink} medium>Worth Owning</Serif>
        <View style={{ marginBottom: px(9) }}><Caps c={C.gold}>Buy these first</Caps></View>
      </Row>
      <View style={{ marginTop: px(14) }}>
        {buy.map(([g, b]) => (
          <Row key={g} style={{ alignItems: "center", height: px(72), borderTopWidth: 0.6, borderTopColor: C.line }}>
            <View style={{ width: px(190) }}><Serif s={23} c={C.ink}>{g}</Serif></View>
            <Sans s={16} c={C.muted} w={666}>{b}</Sans>
          </Row>
        ))}
      </View>
      <View style={{ position: "absolute", left: px(72), right: px(72), top: px(488), borderTopWidth: 0.9, borderTopColor: C.ink, paddingTop: px(12) }}>
        <Sans s={14} c={C.ink}>These are read over weeks, not days. All are sold new, and a used or library copy does just as well.</Sans>
      </View>
    </Slide>

    <Slide bg={C.ink} center>
      <Row gap={58} style={{ alignItems: "center" }}>
        <View style={{ width: px(339) }}>
          <Serif s={40.5} c={C.light} medium>Borrow the Rest</Serif>
          <Sans s={16.5} lh={1.5} c={C.lightMuted} mt={10}>Most other books are read in a week or two. Your library is the place for them.</Sans>
          <View style={{ borderWidth: 0.8, borderColor: C.goldDark, padding: px(17), marginTop: px(20) }}>
            <Caps s={13.5} c={C.goldDark}>Can’t find one?</Caps>
            <Sans s={14.5} c={C.light} mt={7}>The manuals often name a second choice. For a picture book, any good telling of the same story will do.</Sans>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: C.panel, borderWidth: 0.7, borderColor: C.lineDark, paddingHorizontal: px(26), paddingTop: px(24), paddingBottom: px(10) }}>
          <Caps s={13.5} c={C.dim}>At the library</Caps>
          <View style={{ marginTop: px(10) }}>
            {borrow.map(([a, b]) => (
              <Row key={a} style={{ justifyContent: "space-between", alignItems: "center", height: px(54), borderTopWidth: 0.6, borderTopColor: C.lineDark }}>
                <Serif s={21} c={C.light}>{a}</Serif>
                <Sans s={14.5} c={C.goldDark}>{b}</Sans>
              </Row>
            ))}
          </View>
        </View>
      </Row>
    </Slide>

    <Slide bg={C.ink}>
      <Serif s={40.5} c={C.light} medium>Before Each Term</Serif>
      <Columns items={steps} dark />
      <Contact />
    </Slide>
  </Document>
);

const out = process.argv[2] ?? "public/slides/books-and-reading.pdf";
void renderToFile(deck, out).then(() => console.log(`Wrote ${out}`));
