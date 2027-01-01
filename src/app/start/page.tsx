import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import styles from "@/components/auth/Auth.module.css";
import { Screen } from "@/components/Screen";
import { cx, ui } from "@/components/ui/Controls";
import { availableGrades, getCourse, getCourseIndex } from "@/lib/content/load";
import { placementCourses } from "@/server/placement";
import { MON_SAT } from "@/lib/domain/calendar";
import { todayIn } from "@/lib/domain/dates";
import { gradeLabel } from "@/lib/domain/grades";
import { getSession } from "@/server/session";
import { savePlacement, finish } from "./actions";
import { AccountForm, AddChildForm, CalendarForm, ModeChoice, PlacementForm, RemoveChild } from "./forms";
import own from "./page.module.css";

export const metadata: Metadata = { title: "Set up your household" };

const STEPS = [
  ["account", "Household"],
  ["children", "Children"],
  ["placement", "Placement"],
  ["calendar", "School year"],
  ["teaching", "Screen or paper"],
] as const;
type Step = (typeof STEPS)[number][0];

function Steps({ current }: { current: Step }) {
  const at = STEPS.findIndex(([k]) => k === current);
  return (
    <ol className={own.steps}>
      {STEPS.map(([k, label], i) => (
        <li key={k} className={cx(own.step, i === at && own.stepOn, i < at && own.stepDone)}>
          <span className={own.stepNum}>{i + 1}</span>
          {label}
        </li>
      ))}
    </ol>
  );
}

export default async function StartPage({ searchParams }: { searchParams: Promise<{ step?: string; invite?: string }> }) {
  const sp = await searchParams;
  const s = await getSession();
  if (s?.user.role === "student") redirect("/student");
  if (s?.household.onboardedAt) redirect("/parent");

  if (!s) {
    return (
      <Screen label="Set up">
        <div className={cx(styles.wrap, styles.wide)}>
          <Steps current="account" />
          <div className={styles.kicker}>Begin enrollment</div>
          <h1 className={styles.title}>Set up your household</h1>
          <p className={styles.lede}>One parent account covers the household and every child in it. You’ll add the children next, then place them and set the school year.</p>
          <AccountForm invite={sp.invite ?? ""} />
          <p className={styles.foot}>
            Already have an account? <Link href="/sign-in">Sign in</Link>. What we keep about your family, and why, is in our <Link href="/privacy">privacy policy</Link>.
          </p>
        </div>
      </Screen>
    );
  }

  const h = s.household;
  const wanted = (STEPS.find(([k]) => k === sp.step)?.[0] ?? "children") as Step;
  const step: Step = wanted === "account" ? "children" : h.children.length ? wanted : "children";
  const today = todayIn(h.timezone);

  return (
    <Screen label="Set up">
      <div className={cx(styles.wrap, styles.wide)}>
        <Steps current={step} />
        {step === "children" && (
          <>
            <div className={styles.kicker}>{h.name}</div>
            <h1 className={styles.title}>Your children</h1>
            <p className={styles.lede}>Add each child you’ll teach. Kindergarten to Grade 5 is taught by a parent; from Grade 6 a child can have their own login.</p>
            {h.children.length > 0 && (
              <div className={cx(ui.card, own.list)}>
                {h.children.map((c) => (
                  <div key={c.id} className={own.listRow}>
                    <span className={own.listName}>{c.name}</span>
                    <span className={own.listMeta}>{gradeLabel(c.grade)}</span>
                    {!getCourseIndex(c.grade).length && <span className={own.listNote}>{gradeLabel(c.grade)} manuals aren’t loaded yet</span>}
                    <RemoveChild id={c.id} />
                  </div>
                ))}
              </div>
            )}
            <AddChildForm grades={availableGrades()} />
            {h.children.length > 0 && (
              <div className={own.next}>
                <Link href="/start?step=placement" className={cx(ui.btn, ui.dark)}>
                  Continue to placement
                </Link>
              </div>
            )}
          </>
        )}

        {step === "placement" && (
          <>
            <div className={styles.kicker}>Placement</div>
            <h1 className={styles.title}>Where each course starts</h1>
            <p className={styles.lede}>
              Choose where the courses start. Each child’s grade is their base: courses can start there or in a later grade, never an earlier one. If a child is behind
              in a subject, go back and set their grade to that subject’s level, then place the other courses ahead. You can change any of this later in Settings.
            </p>
            <PlacementForm
              action={savePlacement}
              kids={h.children.map((c) => {
                const index = getCourseIndex(c.grade);
                return {
                  id: c.id,
                  name: c.name,
                  grade: gradeLabel(c.grade),
                  courses: index.length ? placementCourses(c) : [],
                  note: index.length ? undefined : `${gradeLabel(c.grade)} manuals aren’t loaded yet; placement opens when they are.`,
                  electives: index
                    .filter((x) => x.elective)
                    .map((x) => ({ id: x.id, name: getCourse(c.grade, x.id)!.course, on: c.enrollments.some((e) => e.courseId === x.id && e.active) })),
                };
              })}
            />
          </>
        )}

        {step === "calendar" && (
          <>
            <div className={styles.kicker}>The school year</div>
            <h1 className={styles.title}>When school starts</h1>
            <p className={styles.lede}>
              The year starts on your first day here and runs 180 school days, around federal holidays and the usual breaks (you can change both on the calendar). Joining
              midyear? Start today. The school days each child was already taught this year count toward the 180; check the number below.
            </p>
            <CalendarForm
              start={h.calStart ?? today}
              week={[...h.schoolDays].sort().join(",") === MON_SAT.join(",") ? "ms" : "mf"}
              kids={h.children.map((c) => ({ id: c.id, name: c.name, prior: c.priorDays }))}
            />
          </>
        )}

        {step === "teaching" && (
          <>
            <div className={styles.kicker}>Screen or paper</div>
            <h1 className={styles.title}>How you’ll teach</h1>
            <p className={styles.lede}>You can switch any child at any time, from the top of the Teaching page.</p>
            <form action={finish}>
              {h.children.map((c) => (
                <ModeChoice key={c.id} id={c.id} name={c.name} initial={c.mode} />
              ))}
              <div className={own.next}>
                <Link href="/start?step=calendar" className={ui.quiet}>
                  Back
                </Link>
                <button type="submit" className={cx(ui.btn, ui.dark)}>
                  Finish setting up
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </Screen>
  );
}
