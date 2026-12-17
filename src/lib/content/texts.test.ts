import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getCourse } from "./load";
import { findTexts, getTextEntry, getTextParts, textIndex, textsForCourse } from "./texts";

const DIR = path.join(process.cwd(), "content", "texts");

describe("texts library", () => {
  it("lists every text file once", () => {
    const files = readdirSync(DIR).filter((f) => f !== "index.json").map((f) => f.replace(/\.json$/, ""));
    expect(textIndex().map((t) => t.slug).sort()).toEqual(files.sort());
    expect(files).toHaveLength(162);
  });

  it("loads every text, with its parts as listed and nothing empty", () => {
    for (const t of textIndex()) {
      const parts = getTextParts(t.slug)!;
      expect(parts.map((p) => [p.group, p.title]), t.slug).toEqual(t.parts.map((p) => [p.group, p.title]));
      for (const p of parts) {
        expect(p.blocks.length, `${t.slug}: ${p.title}`).toBeGreaterThan(0);
        expect(p.blocks.every((b) => b[1].trim()), `${t.slug}: ${p.title}`).toBe(true);
        if (parts.length > 1) expect(p.title, t.slug).not.toBe("");
      }
    }
  });

  it("carries no Project Gutenberg name, as its terms ask when the licence header is removed", () => {
    for (const t of textIndex()) {
      expect(JSON.stringify([t, getTextParts(t.slug)]).includes("Project Gutenberg"), t.slug).toBe(false);
    }
  });

  it("links only to courses that exist", () => {
    for (const t of textIndex()) for (const u of t.uses) for (const c of u.courses) expect(getCourse(u.grade, c), `${t.slug} ${u.grade} ${c}`).not.toBeNull();
    expect(textsForCourse(5, "history").map((t) => t.slug)).toContain("guerber-the-story-of-the-romans");
  });

  it("finds texts by title, author, chapter and grade", () => {
    expect(findTexts("frost snowy", null).map((t) => t.slug)).toEqual(["frost-stopping-by-woods-on-a-snowy-evening"]);
    expect(findTexts("aesops fables", null).map((t) => t.slug)).toContain("aesop-fables-townsend");
    expect(findTexts("baltimore oriole", null).map((t) => t.slug)).toContain("comstock-handbook-of-nature-study");
    expect(findTexts("", 1).every((t) => t.uses.some((u) => u.grade === 1))).toBe(true);
    expect(findTexts("zzz", null)).toEqual([]);
    expect(getTextEntry("../index")).toBeNull();
    expect(getTextParts("../grade-3/index")).toBeNull();
  });
});
