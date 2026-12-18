import { cx, ui } from "@/components/ui/Controls";
import own from "@/app/start/page.module.css";

export type CourseOption = { value: string; label: string; group: string };
export type PlacementCourseView = { id: string; name: string; options: CourseOption[]; current: string };

/** One select per required course: its grade (base grade and up) and term. */
export function CourseSelects({ childId, courses }: { childId: string; courses: PlacementCourseView[] }) {
  return (
    <>
      {courses.map((c) => {
        const groups = [...new Set(c.options.map((o) => o.group))];
        return (
          <label key={c.id} className={own.placeRow}>
            <span className={own.placeCourse}>{c.name}</span>
            <select className={cx(ui.input, own.placeSelect)} name={`place:${childId}:${c.id}`} defaultValue={c.current}>
              {groups.map((g) => (
                <optgroup key={g} label={g}>
                  {c.options
                    .filter((o) => o.group === g)
                    .map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        );
      })}
    </>
  );
}
