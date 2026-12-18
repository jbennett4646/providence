import { FINISHED_POS, firstWeekOfTerm, WEEKS_PER_TERM, WEEKS_PER_YEAR } from "@/lib/content/year";

/*
 * Placement. A child has a base grade, the grade they enrol in, which should
 * be their lowest subject. No course is ever placed below it; any required
 * course may be placed ahead, into a later grade. Grades a course is placed
 * past count as finished in that course.
 */

/** The term that holds a week of the school year (weeks past the year end land in Term 6). */
export function termForWeek(week: number): number {
  const w = Math.max(1, Math.min(WEEKS_PER_YEAR, Math.floor(week)));
  return Math.floor((w - 1) / WEEKS_PER_TERM) + 1;
}

/** School days already taught when a family is in `week`: the weeks before it, full. */
export function priorDaysForWeek(week: number, daysPerWeek: number): number {
  const w = Math.max(1, Math.min(WEEKS_PER_YEAR, Math.floor(week)));
  return Math.min(180, (w - 1) * daysPerWeek);
}

export type PlacementRow = { grade: number; pos: number };

/**
 * The enrollments one course needs to sit at `grade`, `term` for a child of
 * base grade `base`: every grade from the base up to the target (where the
 * course exists) is finished, and the target starts at the term's first week.
 * `remove` lists grades above the target to drop. Throws below the base.
 */
export function placementPlan(
  base: number,
  grade: number,
  term: number,
  existsIn: (grade: number) => boolean,
  enrolledGrades: number[],
): { rows: PlacementRow[]; remove: number[] } {
  if (grade < base) throw new Error("A course can't be placed below the child's base grade");
  if (!Number.isInteger(term) || term < 1 || term > 6) throw new Error("Choose a term from 1 to 6");
  if (!existsIn(grade)) throw new Error(`The course isn't offered in grade ${grade}`);
  const rows: PlacementRow[] = [];
  for (let g = base; g < grade; g++) if (existsIn(g)) rows.push({ grade: g, pos: FINISHED_POS });
  rows.push({ grade, pos: firstWeekOfTerm(term) });
  return { rows, remove: enrolledGrades.filter((g) => g > grade) };
}

/** Where a course stands now, as a (grade, term) choice: a finished grade shows as the next one's Term 1. */
export function currentChoice(enrolled: PlacementRow[], base: number, existsIn: (g: number) => boolean): { grade: number; term: number } {
  if (!enrolled.length) return { grade: base, term: 1 };
  const top = enrolled.reduce((a, b) => (b.grade > a.grade ? b : a));
  if (top.pos >= FINISHED_POS && existsIn(top.grade + 1)) return { grade: top.grade + 1, term: 1 };
  return { grade: top.grade, term: termForWeek(Math.min(top.pos, WEEKS_PER_YEAR)) };
}
