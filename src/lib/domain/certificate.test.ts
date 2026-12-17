import { describe, expect, it } from "vitest";
import { certifiedGrades, completionDate, gradeInWords } from "./certificate";

const req = (g: number) => (g === 9 ? [] : ["a", "b"]);

describe("certifiedGrades", () => {
  it("needs every required course of the grade finished", () => {
    const e = [
      { grade: 1, courseId: "a", pos: 37 },
      { grade: 1, courseId: "b", pos: 37 },
      { grade: 1, courseId: "elective", pos: 3 },
      { grade: 2, courseId: "a", pos: 37 },
      { grade: 2, courseId: "b", pos: 20 },
    ];
    expect(certifiedGrades(e, req)).toEqual([1]);
  });
  it("gives none for a grade the child was never enrolled in", () => {
    expect(certifiedGrades([{ grade: 3, courseId: "a", pos: 37 }], req)).toEqual([]);
  });
  it("gives none for a grade with no required courses", () => {
    expect(certifiedGrades([{ grade: 9, courseId: "a", pos: 37 }], req)).toEqual([]);
  });
});

describe("completionDate", () => {
  it("takes the last day recorded for that grade", () => {
    const recs = [{ grade: 1, doneOn: "2026-05-01" }, { grade: 1, doneOn: "2026-05-20" }, { grade: 2, doneOn: "2026-09-01" }];
    const gates = [{ grade: 1, recordedAt: new Date("2026-05-22T10:00:00Z") }];
    expect(completionDate(1, recs, gates, "2030-01-01")).toBe("2026-05-22");
    expect(completionDate(3, recs, gates, "2030-01-01")).toBe("2030-01-01");
  });
});

it("names grades in words", () => {
  expect(gradeInWords(0)).toBe("Kindergarten");
  expect(gradeInWords(3)).toBe("Grade Three");
});
