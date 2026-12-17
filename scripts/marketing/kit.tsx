/*
 * Shared pieces of the overview slides. Sizes are written in the design's own
 * pixels (1000 wide) and scaled to a 720pt page.
 */
import type { ReactNode } from "react";
import path from "node:path";
import { Font, Link, Page, Path, Svg, Text, View } from "@react-pdf/renderer";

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

export const px = (n: number) => n * 0.72;
export const C = {
  ink: "#1f1c16", panel: "#26211b", cream: "#efe7d7", tan: "#e5dbc4", paper: "#fbf7ef", green: "#33503f",
  gold: "#a87532", goldDark: "#b3813f", goldSoft: "#d9b97c", muted: "#5d5545", light: "#f1e9d9", lightMuted: "#c9bfa9",
  dim: "#8f8571", line: "#cdbd9c", lineDark: "#4a4438",
};

type TP = { s: number; c: string; lh?: number; w?: number; mt?: number; align?: "right"; children: ReactNode };
export const Serif = ({ s, c, lh = 1.15, w, mt = 0, medium, italic, children }: TP & { medium?: boolean; italic?: boolean }) => (
  <Text style={{ fontFamily: "Garamond", fontWeight: medium ? 500 : 400, fontStyle: italic ? "italic" : "normal", fontSize: px(s), color: c, lineHeight: lh, marginTop: px(mt - s * 0.14), marginBottom: px(s * 0.16), width: w && px(w) }}>{children}</Text>
);
export const Sans = ({ s, c, lh = 1.45, w, mt = 0, align, children }: TP) => (
  <Text style={{ fontFamily: "Franklin", fontSize: px(s), color: c, lineHeight: lh, marginTop: px(mt), width: w && px(w), textAlign: align }}>{children}</Text>
);
export const Caps = ({ s = 14, c, mt = 0, children }: { s?: number; c: string; mt?: number; children: string }) => (
  <Text style={{ fontFamily: "Franklin", fontSize: px(s), letterSpacing: px(s * 0.17), color: c, marginTop: px(mt) }}>{children.toUpperCase()}</Text>
);
export const Slide = ({ bg, top = 58, center, children }: { bg: string; top?: number; center?: boolean; children: ReactNode }) => (
  <Page size={[720, 404.64]} style={{ backgroundColor: bg, paddingHorizontal: px(72), paddingTop: center ? 0 : px(top), justifyContent: center ? "center" : "flex-start" }}>{children}</Page>
);
export const Row = ({ gap = 0, style, children }: { gap?: number; style?: object; children: ReactNode }) => (
  <View style={{ flexDirection: "row", gap: px(gap), ...style }}>{children}</View>
);
export const Foot = ({ children }: { children: ReactNode }) => (
  <View style={{ position: "absolute", left: px(72), right: px(72), top: px(483), borderTopWidth: 0.6, borderTopColor: C.lineDark, paddingTop: px(15), flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>{children}</View>
);

export const Masthead = () => (
    <Row gap={10} style={{ alignItems: "center" }}>
      <Svg viewBox="0 0 28 32" style={{ width: px(28), height: px(32) }}>
        <Path d="M1 1H27V19C27 25 20 29 14 31C8 29 1 25 1 19Z M14 7V23 M6.5 14.5H21.5" stroke={C.goldDark} strokeWidth={1.1} fill="none" />
      </Svg>
      <Text style={{ fontFamily: "Garamond", fontSize: px(19), letterSpacing: px(2), color: C.goldDark }}>PROVIDENCE HOME ACADEMY</Text>
    </Row>
);

export const Contact = () => (
    <Foot>
      <Text style={{ fontFamily: "Garamond", fontSize: px(15), letterSpacing: px(1.7), color: C.goldDark }}>PROVIDENCE HOME ACADEMY</Text>
      <Text style={{ fontFamily: "Franklin", fontSize: px(14.5), color: C.light }}>
        <Link src="https://providence-home.academy" style={{ color: C.light, textDecoration: "none" }}>providence-home.academy</Link> · Josh Bennett ·{" "}
        <Link src="mailto:josh@joshwbennett.com" style={{ color: C.light, textDecoration: "none" }}>josh@joshwbennett.com</Link> · 678-544-7328
      </Text>
    </Foot>
);

/** Column width on the three-across slides. */
export const third = (1000 - 144 - 66) / 3;
