import "server-only";
import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "@/db/client";
import { enrollments } from "@/db/schema";
import { availableGrades, getCourse, getCourseIndex } from "@/lib/content/load";
import { gradeLabel } from "@/lib/domain/grades";
import { currentChoice, placementPlan } from "@/lib/domain/placement";
import type { Child } from "./state";

/** Whether `id` is a required course with content in `grade`. */
const requiredIn = (id: string) => (g: number) => {
  const c = getCourse(g, id);
  return !!c && !c.elective;
};

export type PlacementCourse = {
  id: string;
  name: string;
  /** "grade:term" values on offer, base grade and up. */
  options: { value: string; label: string; group: string }[];
  current: string;
};

/** The child's required courses, each with the grades and terms it may be placed at. */
export function placementCourses(child: Pick<Child, "grade" | "enrollments">): PlacementCourse[] {
  const grades = availableGrades().filter((g) => g >= child.grade);
  return getCourseIndex(child.grade)
    .filter((x) => !x.elective)
    .map((x) => {
      const exists = requiredIn(x.id);
      const options = grades.filter(exists).flatMap((g) =>
        getCourse(g, x.id)!.terms.map((t) => ({
          value: `${g}:${t.term}`,
          label: `${gradeLabel(g)} · Term ${t.term}${t.title ? ` · ${t.title.length > 40 ? t.title.slice(0, 38) + "…" : t.title}` : ""}`,
          group: gradeLabel(g),
        })),
      );
      const enrolled = child.enrollments.filter((e) => e.courseId === x.id).map((e) => ({ grade: e.grade, pos: e.pos }));
      const cur = currentChoice(enrolled, child.grade, exists);
      return { id: x.id, name: getCourse(child.grade, x.id)!.course, options, current: `${cur.grade}:${cur.term}` };
    });
}

/** Parse a "grade:term" value. */
export function parseChoice(v: unknown): { grade: number; term: number } | null {
  const m = /^(\d{1,2}):([1-6])$/.exec(String(v ?? ""));
  return m ? { grade: Number(m[1]), term: Number(m[2]) } : null;
}

/** Move one course to `grade`, `term`. Grades it passes count as finished; later grades are dropped. */
export async function placeCourse(db: Db, child: Pick<Child, "id" | "grade" | "enrollments">, courseId: string, grade: number, term: number) {
  const exists = requiredIn(courseId);
  if (!availableGrades().includes(grade)) throw new Error(`No ${gradeLabel(grade)} content`);
  const enrolled = child.enrollments.filter((e) => e.courseId === courseId).map((e) => e.grade);
  const plan = placementPlan(child.grade, grade, term, exists, enrolled);
  await db.transaction(async (tx) => {
    if (plan.remove.length) {
      await tx
        .delete(enrollments)
        .where(and(eq(enrollments.childId, child.id), eq(enrollments.courseId, courseId), inArray(enrollments.grade, plan.remove)));
    }
    for (const r of plan.rows) {
      await tx
        .insert(enrollments)
        .values({ childId: child.id, grade: r.grade, courseId, pos: r.pos })
        .onConflictDoUpdate({
          target: [enrollments.childId, enrollments.grade, enrollments.courseId],
          set: { pos: r.pos, reviewTerm: null, followUpWeek: null, followUpText: null, active: true },
        });
    }
  });
}
