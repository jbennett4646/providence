/*
 * End-of-grade certificates. A grade earns one only when the child was
 * enrolled in every required course of that grade and finished each of them
 * (position 37). A child placed straight into a later grade earns none for
 * the grades skipped. Electives never count.
 */

export type CertEnrollment = { grade: number; courseId: string; pos: number };

export const FINISHED = 37;

/** Grades the child has a certificate for, ascending. `requiredFor` lists a grade's required course ids. */
export function certifiedGrades(enrollments: CertEnrollment[], requiredFor: (grade: number) => string[]): number[] {
  const grades = [...new Set(enrollments.map((e) => e.grade))].sort((a, b) => a - b);
  return grades.filter((g) => {
    const required = requiredFor(g);
    if (!required.length) return false;
    return required.every((id) => enrollments.some((e) => e.grade === g && e.courseId === id && e.pos >= FINISHED));
  });
}

/** The day the grade was finished: the last lesson or term check recorded for it, else `fallback`. */
export function completionDate(
  grade: number,
  records: { grade: number; doneOn: string }[],
  gates: { grade: number; recordedAt: Date }[],
  fallback: string,
): string {
  const days = [
    ...records.filter((r) => r.grade === grade).map((r) => r.doneOn),
    ...gates.filter((g) => g.grade === grade).map((g) => g.recordedAt.toISOString().slice(0, 10)),
  ];
  return days.length ? days.sort().at(-1)! : fallback;
}

const WORDS = ["Kindergarten", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** "Grade Three", "Kindergarten". */
export function gradeInWords(grade: number): string {
  return grade === 0 ? WORDS[0] : `Grade ${WORDS[grade] ?? grade}`;
}
