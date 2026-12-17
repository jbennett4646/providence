import { Fragment, type ReactNode } from "react";
import type { TextBlock } from "@/lib/content/texts";
import styles from "./TextBody.module.css";

/** Sets _underscored_ words in italics, as the printed books had them. */
function italics(text: string): ReactNode {
  const bits = text.split(/_([^_]+)_/);
  if (bits.length === 1) return text;
  return bits.map((b, i) => (i % 2 ? <em key={i}>{b}</em> : <Fragment key={i}>{b}</Fragment>));
}

/**
 * A text's blocks: p a paragraph, v verse or set lines (line breaks and
 * indents kept), l one paragraph to a line (Bible verses), m a table in
 * fixed-width type, h a heading within the part.
 */
export function TextBody({ blocks, idPrefix = "h" }: { blocks: TextBlock[]; idPrefix?: string }) {
  return (
    <div className={styles.body}>
      {blocks.map(([kind, text], i) => {
        if (kind === "h")
          return (
            <h3 key={i} id={`${idPrefix}${i}`} className={styles.h}>
              {text}
            </h3>
          );
        if (kind === "v")
          return (
            <p key={i} className={styles.v}>
              {italics(text)}
            </p>
          );
        if (kind === "m")
          return (
            <pre key={i} className={styles.m}>
              {text}
            </pre>
          );
        if (kind === "l")
          return (
            <Fragment key={i}>
              {text.split("\n").map((line, j) => (
                <p key={j} className={styles.l}>
                  {italics(line)}
                </p>
              ))}
            </Fragment>
          );
        return (
          <p key={i} className={styles.p}>
            {italics(text)}
          </p>
        );
      })}
    </div>
  );
}
