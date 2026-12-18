import { describe, expect, it } from "vitest";
import { currentChoice, placementPlan, priorDaysForWeek, termForWeek } from "./placement";

const all = () => true;

describe("week to term", () => {
  it("puts a week in its term", () => {
    expect(termForWeek(1)).toBe(1);
    expect(termForWeek(6)).toBe(1);
    expect(termForWeek(14)).toBe(3);
    expect(termForWeek(36)).toBe(6);
    expect(termForWeek(50)).toBe(6);
  });
  it("counts the full weeks before as days taught", () => {
    expect(priorDaysForWeek(14, 5)).toBe(65);
    expect(priorDaysForWeek(1, 5)).toBe(0);
    expect(priorDaysForWeek(36, 6)).toBe(180);
  });
});

describe("placementPlan", () => {
  it("places at the base grade", () => {
    expect(placementPlan(3, 3, 3, all, [3])).toEqual({ rows: [{ grade: 3, pos: 13 }], remove: [] });
  });
  it("finishes the grades a course is placed past", () => {
    expect(placementPlan(2, 4, 2, all, [2])).toEqual({ rows: [{ grade: 2, pos: 37 }, { grade: 3, pos: 37 }, { grade: 4, pos: 7 }], remove: [] });
  });
  it("skips grades where the course doesn't exist", () => {
    expect(placementPlan(2, 4, 1, (g) => g >= 3, []).rows).toEqual([{ grade: 3, pos: 37 }, { grade: 4, pos: 1 }]);
  });
  it("drops later grades when moved back down", () => {
    expect(placementPlan(2, 3, 1, all, [2, 3, 4, 5]).remove).toEqual([4, 5]);
  });
  it("never goes below the base grade", () => {
    expect(() => placementPlan(3, 2, 1, all, [])).toThrow();
  });
  it("needs the course to exist in the target grade", () => {
    expect(() => placementPlan(2, 2, 1, (g) => g >= 3, [])).toThrow();
  });
});

describe("currentChoice", () => {
  it("reads the highest grade's term", () => {
    expect(currentChoice([{ grade: 2, pos: 37 }, { grade: 3, pos: 14 }], 2, all)).toEqual({ grade: 3, term: 3 });
  });
  it("shows a finished grade as the next grade's Term 1", () => {
    expect(currentChoice([{ grade: 3, pos: 37 }], 3, all)).toEqual({ grade: 4, term: 1 });
    expect(currentChoice([{ grade: 5, pos: 37 }], 3, (g) => g <= 5)).toEqual({ grade: 5, term: 6 });
  });
  it("defaults to the base grade, Term 1", () => {
    expect(currentChoice([], 4, all)).toEqual({ grade: 4, term: 1 });
  });
});
