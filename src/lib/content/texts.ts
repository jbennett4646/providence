import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";

/*
 * The texts library: public-domain readings the manuals assign, in full, as
 * their authors wrote them. `content/texts/index.json` lists every text;
 * `<slug>.json` holds its parts (chapters). Built by `scripts/content/texts.py`.
 */

/** A block of a text: [kind, text]. See `TextBody` for how each kind is set. */
export const textBlock = z.tuple([z.enum(["p", "v", "l", "m", "h"]), z.string()]);

const partHead = z.object({ title: z.string(), group: z.string().optional() }).strict();

export const textPart = partHead.extend({ blocks: z.array(textBlock) }).strict();
export const textFile = z.object({ parts: z.array(textPart).min(1) }).strict();

export const textEntry = z
  .object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(1),
    by: z.string(),
    author: z.string(),
    shelf: z.string(),
    source: z.string().min(1),
    words: z.number().int().positive(),
    parts: z.array(partHead).min(1),
    uses: z.array(z.object({ grade: z.number().int(), courses: z.array(z.string()) }).strict()),
  })
  .strict();

export type TextBlock = z.infer<typeof textBlock>;
export type TextPart = z.infer<typeof textPart>;
export type TextEntry = z.infer<typeof textEntry>;

/** Past this, "Print the whole text" is not offered: it would run to hundreds of pages. */
export const PRINT_ALL_WORDS = 60_000;

const DIR = path.join(process.cwd(), "content", "texts");

let index: TextEntry[] | null = null;
const files = new Map<string, TextPart[]>();

/** Every text, shelf by shelf, in title order within a shelf. */
export function textIndex(): TextEntry[] {
  index ??= z.array(textEntry).parse(JSON.parse(readFileSync(path.join(DIR, "index.json"), "utf8")));
  return index;
}

export function getTextEntry(slug: string): TextEntry | null {
  return textIndex().find((t) => t.slug === slug) ?? null;
}

/** A text's parts, or null if there is no such text. */
export function getTextParts(slug: string): TextPart[] | null {
  if (!getTextEntry(slug)) return null;
  const cached = files.get(slug);
  if (cached) return cached;
  const { parts } = textFile.parse(JSON.parse(readFileSync(path.join(DIR, `${slug}.json`), "utf8")));
  files.set(slug, parts);
  return parts;
}

/** The texts a course's manuals name. */
export function textsForCourse(grade: number, courseId: string): TextEntry[] {
  return textIndex().filter((t) => t.uses.some((u) => u.grade === grade && u.courses.includes(courseId)));
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ’'"“”]/g, "")
    .toLowerCase();

/** The texts matching a search (every word, in the title, byline or a part's title) and, if given, a grade. */
export function findTexts(query: string, grade: number | null): TextEntry[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  return textIndex().filter((t) => {
    if (grade != null && !t.uses.some((u) => u.grade === grade)) return false;
    if (!words.length) return true;
    const head = fold(`${t.title} ${t.by} ${t.author}`);
    return words.every((w) => head.includes(w)) || t.parts.some((p) => words.every((w) => fold(p.title).includes(w)));
  });
}
