import type { Metadata } from "next";
import Image from "next/image";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import styles from "./page.module.css";

export const metadata: Metadata = { title: "Slides" };

const decks = [
  { title: "Introduction", note: "The academy, how it works, and tuition.", pages: 9, pdf: "/slides.pdf", cover: "/slides/introduction.png" },
  { title: "Books & Reading", note: "What we provide, what to buy, and what to borrow.", pages: 7, pdf: "/slides/books-and-reading.pdf", cover: "/slides/books-and-reading.png" },
  { title: "Kindergarten Overview", note: "What a kindergartener learns. Course manuals to come.", pages: 7, pdf: "/slides/kindergarten-overview.pdf", cover: "/slides/kindergarten-overview.png" },
  { title: "Grade One Overview", note: "What a first grader learns, and how the year runs.", pages: 7, pdf: "/slides/grade-1-overview.pdf", cover: "/slides/grade-1-overview.png" },
  { title: "Grade Three Overview", note: "What a third grader learns, and how the year runs.", pages: 7, pdf: "/slides/grade-3-overview.pdf", cover: "/slides/grade-3-overview.png" },
];

/** Public: the marketing slides, each a PDF in public/. */
export default function SlidesPage() {
  return (
    <main data-screen-label="Slides">
      <div className={styles.body}>
        <h1 className={styles.title}>Slides</h1>
        <p className={styles.lede}>Choose a set to open. Each is a PDF you can read, print or share.</p>
        <ul className={styles.list}>
          {decks.map((d) => (
            <li key={d.pdf}>
              <a href={d.pdf} className={styles.card}>
                <Image src={d.cover} alt="" width={1000} height={562} unoptimized className={styles.cover} />
                <h2 className={styles.name}>{d.title}</h2>
                <p className={styles.note}>{d.note}</p>
                <p className={styles.pages}>PDF, {d.pages} slides</p>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <MarketingFooter>
        <span>providence-home.academy</span>
      </MarketingFooter>
    </main>
  );
}
