import type { Metadata } from "next";
import Link from "next/link";
import { cx, ui } from "@/components/ui/Controls";
import { findTexts, textIndex, type TextEntry } from "@/lib/content/texts";
import { gradeLabel } from "@/lib/domain/grades";
import { requireHousehold } from "@/server/session";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Texts library" };

type Search = { q?: string | string[]; grade?: string | string[] };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** The readings the manuals assign that are in the public domain, in full. */
export default async function TextsPage({ searchParams }: { searchParams: Promise<Search> }) {
  await requireHousehold();
  const sp = await searchParams;
  const q = one(sp.q).trim().slice(0, 80);
  const all = textIndex();
  const grades = [...new Set(all.flatMap((t) => t.uses.map((u) => u.grade)))].sort((a, b) => a - b);
  const grade = grades.find((g) => String(g) === one(sp.grade)) ?? null;
  const found = findTexts(q, grade);
  const shelves = new Map<string, TextEntry[]>();
  for (const t of found) shelves.set(t.shelf, [...(shelves.get(t.shelf) ?? []), t]);
  const href = (g: number | null) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (g != null) p.set("grade", String(g));
    return p.size ? `/texts?${p}` : "/texts";
  };

  return (
    <main data-screen-label="Texts library" className={styles.screen}>
      <div className={styles.band}>
        <div className={styles.bandIn}>
          <Link href="/course" className={ui.back}>
            ← Course manuals
          </Link>
          <h1 className={styles.title}>Texts library</h1>
          <p className={styles.subtitle}>
            The books, poems, hymns and documents the manuals assign that are in the public domain, as their authors wrote them. Read them here or print them at home.
          </p>
          <form action="/texts" className={styles.search} role="search">
            <input className={cx(ui.input, styles.input)} type="search" name="q" defaultValue={q} placeholder="Title, author or chapter" aria-label="Search the library" maxLength={80} />
            {grade != null && <input type="hidden" name="grade" value={grade} />}
            <button type="submit" className={cx(ui.btn, ui.dark)}>
              Search
            </button>
          </form>
          <div className={styles.grades}>
            <Link href={href(null)} className={cx(ui.pill, grade == null && ui.pillOn)}>
              All grades
            </Link>
            {grades.map((g) => (
              <Link key={g} href={href(g)} className={cx(ui.pill, grade === g && ui.pillOn)}>
                {gradeLabel(g)}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.body}>
        <p className={styles.count} role="status">
          {found.length === 0
            ? "Nothing matches. Try an author’s last name, or one word of the title."
            : `${found.length} ${found.length === 1 ? "text" : "texts"}${q ? ` for “${q}”` : ""}${grade != null ? ` named in the ${gradeLabel(grade)} manuals` : ""}`}
        </p>
        {[...shelves].map(([shelf, texts]) => (
          <section key={shelf} className={cx(ui.card, styles.shelf)}>
            <h2 className={styles.shelfTitle}>{shelf}</h2>
            <ul className={styles.list}>
              {texts.map((t) => (
                <li key={t.slug} className={styles.item}>
                  <Link href={`/texts/${t.slug}`} className={styles.name}>
                    {t.title}
                  </Link>
                  {t.by && <span className={styles.by}>{t.by}</span>}
                  {t.uses.length > 0 && (
                    <span className={styles.uses}>
                      {t.uses.length === 1 ? "Grade" : "Grades"} {t.uses.map((u) => u.grade).join(", ")}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <p className={styles.note}>Public domain in the United States. In other countries some of these texts may still be in copyright.</p>
      </div>
    </main>
  );
}
