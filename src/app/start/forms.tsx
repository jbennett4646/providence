"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import { signUp, type FormState } from "@/app/auth-actions";
import styles from "@/components/auth/Auth.module.css";
import { Field } from "@/components/auth/Field";
import { cx, ui } from "@/components/ui/Controls";
import { gradeLabel } from "@/lib/domain/grades";
import { addChild, removeChild, saveCalendar, type StepState } from "./actions";
import own from "./page.module.css";
import { CourseSelects, type PlacementCourseView } from "@/components/placement/CourseSelects";

const STATES = "AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY".split(" ");

export function AccountForm({ invite }: { invite: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(signUp, {});
  const [st, setSt] = useState("GA");
  const v = state.values;
  return (
    <form action={action} className={cx(ui.card, styles.form)} key={v ? JSON.stringify(v) : "new"}>
      <Field label="Household" name="household" placeholder="e.g. The Hartwell Family" required maxLength={80} defaultValue={v?.household} />
      <div className={styles.row}>
        <Field label="Your email" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={v?.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" required minLength={10} hint="At least 10 characters." />
      </div>
      <div className={styles.row}>
        <label className={styles.field}>
          <span className={styles.label}>State</span>
          <select className={ui.input} name="state" value={st} onChange={(e) => setSt(e.target.value)}>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {st !== "GA" && <span className={styles.hint}>Families anywhere may enroll. State reporting covers Georgia for now; tell us your state and we’ll add it.</span>}
        </label>
        <Field label="Parish or co-op invite code" name="invite" defaultValue={v?.invite ?? invite} maxLength={20} hint="Optional. From your parish or co-op, if it covers your household." />
      </div>
      {state.error && <p className={styles.error}>{state.error}</p>}
      <div className={styles.actions}>
        <button type="submit" className={cx(ui.btn, ui.dark)} disabled={pending}>
          {pending ? "Creating the account…" : "Create the account"}
        </button>
      </div>
    </form>
  );
}

export function AddChildForm({ grades }: { grades: number[] }) {
  const [state, action, pending] = useActionState<StepState, FormData>(addChild, {});
  const [key, setKey] = useState(0);
  return (
    <form
      key={key}
      action={async (f) => {
        await action(f);
        setKey((k) => k + 1);
      }}
      className={cx(ui.card, styles.form)}
    >
      <div className={styles.row}>
        <Field label="Child’s name" name="name" required maxLength={40} />
        <label className={styles.field}>
          <span className={styles.label}>Grade</span>
          <select className={ui.input} name="grade" defaultValue={3}>
            {grades.map((g) => (
              <option key={g} value={g}>
                {gradeLabel(g)}
              </option>
            ))}
          </select>
          <span className={styles.hint}>Their lowest subject. Courses can be placed ahead on the next step.</span>
        </label>
      </div>
      {state.error && <p className={styles.error}>{state.error}</p>}
      <div className={styles.actions}>
        <button type="submit" className={cx(ui.btn, ui.outline)} disabled={pending}>
          Add the child
        </button>
      </div>
    </form>
  );
}

export function RemoveChild({ id }: { id: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className={ui.quiet} disabled={pending} onClick={() => start(() => removeChild(id))}>
      Remove
    </button>
  );
}

export function CalendarForm({ start, week, kids }: { start: string; week: "mf" | "ms"; kids: { id: string; name: string; prior: number }[] }) {
  const [state, action, pending] = useActionState<StepState, FormData>(saveCalendar, {});
  const [w, setW] = useState(week);
  return (
    <form action={action} className={cx(ui.card, styles.form)}>
      <div className={styles.row}>
        <Field label="First day of school" name="start" type="date" defaultValue={start} required />
        <div className={styles.field}>
          <span className={styles.label}>School week</span>
          <input type="hidden" name="week" value={w} />
          <div className={ui.segmented} style={{ alignSelf: "flex-start" }}>
            {(["mf", "ms"] as const).map((k) => (
              <button key={k} type="button" className={cx(ui.segment, w === k && ui.segmentOn)} aria-pressed={w === k} onClick={() => setW(k)}>
                {k === "mf" ? "Mon–Fri" : "Mon–Sat"}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.label}>School days already taught this year</div>
      {kids.map((k) => (
        <label key={k.id} className={own.priorRow}>
          <span>{k.name}</span>
          <input className={cx(ui.input, own.priorInput)} type="number" name={`prior:${k.id}`} min={0} max={180} defaultValue={k.prior} />
        </label>
      ))}
      {state.error && <p className={styles.error}>{state.error}</p>}
      <div className={styles.actions}>
        <Link href="/start?step=placement" className={ui.quiet}>
          Back
        </Link>
        <button type="submit" className={cx(ui.btn, ui.dark)} disabled={pending}>
          Continue
        </button>
      </div>
    </form>
  );
}

export function ModeChoice({ id, name, initial }: { id: string; name: string; initial: "screen" | "paper" }) {
  const [mode, setMode] = useState(initial);
  return (
    <div className={cx(ui.card, own.place)}>
      <div className={own.placeName}>{name}</div>
      <input type="hidden" name={`mode:${id}`} value={mode} />
      <div className={own.modes}>
        <button type="button" className={cx(own.mode, mode === "screen" && own.modeOn)} aria-pressed={mode === "screen"} onClick={() => setMode("screen")}>
          <span className={own.modeKicker}>On screen</span>
          <span className={own.modeTitle}>Teach from the day’s page</span>
          <span className={own.modeBody}>Each morning’s drill and task appear with the manual text, ready on a laptop or tablet. You record each one as you go.</span>
        </button>
        <button type="button" className={cx(own.mode, mode === "paper" && own.modeOn)} aria-pressed={mode === "paper"} onClick={() => setMode("paper")}>
          <span className={own.modeKicker}>On paper</span>
          <span className={own.modeTitle}>Print the manuals, keep the screen away</span>
          <span className={own.modeBody}>Print the year plan once and one term manual at a time. Once a week, tell us how the week went. At each term check, enter the score.</span>
        </button>
      </div>
    </div>
  );
}

type PlaceKid = {
  id: string;
  name: string;
  grade: string;
  courses: PlacementCourseView[];
  electives: { id: string; name: string; on: boolean }[];
  note?: string;
};

/** Placement: one question for the whole household, or each course placed by hand. */
export function PlacementForm({ kids, action }: { kids: PlaceKid[]; action: (f: FormData) => void }) {
  const [how, setHow] = useState<"new" | "partway" | "custom">("new");
  const [week, setWeek] = useState(1);
  const term = Math.floor((Math.max(1, Math.min(36, week)) - 1) / 6) + 1;
  const choices = [
    ["new", "We’re starting a new school year", "Every course starts at Week 1."],
    ["partway", "We’re joining partway through the year", "Tell us the week you’re in, and every course starts at the beginning of that term."],
    ["custom", "I’ll place each course myself", "For a child who is ahead in some subjects. Any course can start in a later grade, never an earlier one."],
  ] as const;
  return (
    <form action={action}>
      <input type="hidden" name="how" value={how} />
      <div className={cx(ui.card, own.place)}>
        {choices.map(([k, label, hint]) => (
          <label key={k} className={own.howRow}>
            <input type="radio" name="howPick" checked={how === k} onChange={() => setHow(k)} />
            <span>
              <span className={own.howLabel}>{label}</span>
              <span className={own.listNote}>{hint}</span>
            </span>
          </label>
        ))}
        {how === "partway" && (
          <label className={own.howWeek}>
            <span className={styles.label}>Week of the school year you’re in now</span>
            <input className={cx(ui.input, own.priorInput)} type="number" name="week" min={1} max={36} value={week} onChange={(e) => setWeek(Number(e.target.value) || 1)} />
            <span className={own.listNote}>
              Week {Math.max(1, Math.min(36, week))} falls in Term {term}, so every course starts at Week {(term - 1) * 6 + 1}. The days already taught are filled in for
              you on the next step.
            </span>
          </label>
        )}
      </div>
      {kids.map((c) => (
        <div key={c.id} className={cx(ui.card, own.place)}>
          <div className={own.placeName}>
            {c.name} · {c.grade}
          </div>
          {c.note && <p className={own.listNote}>{c.note}</p>}
          {how === "custom" && <CourseSelects childId={c.id} courses={c.courses} />}
          {c.electives.length > 0 && (
            <div className={own.electives}>
              <div className={styles.label}>Electives · optional, not graded</div>
              {c.electives.map((x) => (
                <label key={x.id} className={own.elective}>
                  <input type="checkbox" name={`el:${c.id}:${x.id}`} defaultChecked={x.on} />
                  {x.name}
                </label>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className={own.next}>
        <Link href="/start?step=children" className={ui.quiet}>
          Back
        </Link>
        <button type="submit" className={cx(ui.btn, ui.dark)}>
          Continue to the school year
        </button>
      </div>
    </form>
  );
}
