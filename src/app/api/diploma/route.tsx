import type { NextRequest } from "next/server";
import { certificateDate, childCertificates, DiplomaDoc, DIPLOMA_GRADE } from "@/server/certificate";
import { renderPdf } from "@/server/forms/pdf";
import { getSession } from "@/server/session";
import { householdContext, loadChildRecords } from "@/server/state";

/** A child's diploma, once Grade 12 is finished. */
export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s || s.user.role !== "parent") return new Response("Sign in first", { status: 401 });
  const child = s.household.children.find((c) => c.id === req.nextUrl.searchParams.get("child"));
  if (!child) return new Response("No such child", { status: 404 });
  if (!childCertificates(child).includes(DIPLOMA_GRADE)) return new Response("Grade 12 is not finished yet", { status: 404 });
  const ctx = householdContext(s.household);
  const rec = await loadChildRecords(child.id, ctx.today);
  const date = certificateDate(child, DIPLOMA_GRADE, rec.records, ctx.today);
  const pdf = await renderPdf(<DiplomaDoc name={child.name} date={date} />);
  const slug = child.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="diploma-${slug}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
