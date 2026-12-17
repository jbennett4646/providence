import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/texts/PrintButton";
import { TextBody } from "@/components/texts/TextBody";
import { cx, ui } from "@/components/ui/Controls";
import { getCourse } from "@/lib/content/load";
import { getTextEntry, getTextParts, PRINT_ALL_WORDS, type TextEntry } from "@/lib/content/texts";
import { gradeLabel } from "@/lib/domain/grades";
import { requireHousehold } from "@/server/session";
import styles from "../page.module.css";

type Params = { slug: string };
type Search = { part?: string | string[] };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: getTextEntry(slug)?.title ?? "Text" };
}

/** Parts in order, gathered under the book's own divisions (Part I, Book II…). */
function grouped(parts: TextEntry["parts"]) {
  const out: { group?: string; items: { n: number; title: string }[] }[] = [];
  parts.forEach((p, i) => {
    if (!out.length || out[out.length - 1].group !== p.group) out.push({ group: p.group, items: [] });
    out[out.length - 1].items.push({ n: i + 1, title: p.title });
  });
  return out;
}

/** One text: its chapters, or a chapter at a time (`?part=3`), or the whole of it (`?part=all`). */
export default async function TextPage({ params, searchParams }: { params: Promise<Params>; searchParams: Promise<Search> }) {
  await requireHousehold();
  const { slug } = await params;
  const entry = getTextEntry(slug);
  const parts = entry && getTextParts(slug);
  if (!entry || !parts) notFound();

  const sp = (await searchParams).part;
  const want = Array.isArray(sp) ? sp[0] : sp;
  const single = parts.length === 1;
  const canPrintAll = !single && entry.words <= PRINT_ALL_WORDS;
  const whole = single || (want === "all" && canPrintAll);
  const n = !whole && want && /^\d{1,4}$/.test(want) ? Number(want) : null;
  if (n != null && (n < 1 || n > parts.length)) notFound();
  const part = n != null ? parts[n - 1] : null;
  const jumps = part ? part.blocks.flatMap((b, i) => (b[0] === "h" ? [{ i, title: b[1] }] : [])) : [];
  const href = (k: number | string) => `/texts/${slug}?part=${k}`;

  const pager = part && n != null && (
    <nav className={styles.pager} aria-label="Chapters" data-noprint="1">
      {n > 1 ? <Link href={href(n - 1)}>← {parts[n - 2].title}</Link> : <span />}
      {n < parts.length ? <Link href={href(n + 1)}>{parts[n].title} →</Link> : <span />}
    </nav>
  );

  return (
    <main data-screen-label="Text" data-print-page="1" className={styles.screen}>
      <div className={styles.band} data-print-plain="1">
        <div className={styles.bandIn}>
          <span data-noprint="1">
            {part || (whole && !single) ? (
              <Link href={`/texts/${slug}`} className={ui.back}>
                ← Contents
              </Link>
            ) : (
              <Link href="/texts" className={ui.back}>
                ← Texts library
              </Link>
            )}
          </span>
          <div className={styles.titleRow}>
            <div>
              <div className={ui.kicker}>{part ? entry.title : entry.shelf}</div>
              <h1 className={cx(styles.title, part && styles.partTitle)}>{part ? part.title : entry.title}</h1>
              {part?.group && <p className={styles.subtitle}>{part.group}</p>}
              {!part && entry.by && <p className={styles.subtitle}>{entry.by}</p>}
            </div>
            <div className={styles.actions} data-noprint="1">
              {part || whole ? (
                <PrintButton>{part ? "Print this chapter" : "Print"}</PrintButton>
              ) : (
                canPrintAll && (
                  <Link href={href("all")} className={cx(ui.btn, ui.dark)}>
                    Open the whole text to print
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
      <div className={styles.body}>
        <article className={cx(ui.card, styles.sheet)} data-print-plain="1">
          {part ? (
            <>
              {jumps.length > 3 && (
                <details className={styles.jumps} data-noprint="1">
                  <summary>In this chapter</summary>
                  <div className={styles.jumpList}>
                    {jumps.map((j) => (
                      <a key={j.i} href={`#h${j.i}`}>
                        {j.title}
                      </a>
                    ))}
                  </div>
                </details>
              )}
              <TextBody blocks={part.blocks} />
            </>
          ) : whole ? (
            parts.map((p, i) => (
              <section key={i}>
                {p.title && <h2 className={styles.wholePart}>{p.group ? `${p.group} · ${p.title}` : p.title}</h2>}
                <TextBody blocks={p.blocks} idPrefix={`s${i}h`} />
              </section>
            ))
          ) : (
            <nav aria-label="Contents">
              {grouped(entry.parts).map((g, i) => (
                <div key={i} className={styles.group}>
                  {g.group && <h2 className={styles.groupTitle}>{g.group}</h2>}
                  <ul className={styles.contents}>
                    {g.items.map((p) => (
                      <li key={p.n}>
                        <Link href={href(p.n)}>{p.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          )}
          {pager}
        </article>
        <div className={styles.about}>
          <p>{entry.source}</p>
          {!part && entry.uses.length > 0 && (
            <p data-noprint="1">
              Named in the manuals for{" "}
              {entry.uses.map((u) => `${gradeLabel(u.grade)} (${u.courses.map((c) => getCourse(u.grade, c)?.course ?? c).join(", ")})`).join("; ")}.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
