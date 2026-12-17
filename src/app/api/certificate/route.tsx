import type { NextRequest } from "next/server";
import { gradeInWords } from "@/lib/domain/certificate";
import { CertificateDoc, certificateDate, childCertificates } from "@/server/certificate";
import { renderPdf } from "@/server/forms/pdf";
import { getSession } from "@/server/session";
import { householdContext, loadChildRecords } from "@/server/state";

/** A child's end-of-grade certificate, for any grade they have finished. */
export async function GET(req: NextRequest) {
  const s = await getSession();
  if (!s || s.user.role !== "parent") return new Response("Sign in first", { status: 401 });
  const child = s.household.children.find((c) => c.id === req.nextUrl.searchParams.get("child"));
  if (!child) return new Response("No such child", { status: 404 });
  const grade = Number(req.nextUrl.searchParams.get("grade"));
  if (!childCertificates(child).includes(grade)) return new Response("This grade is not finished yet", { status: 404 });
  const ctx = householdContext(s.household);
  const rec = await loadChildRecords(child.id, ctx.today);
  const date = certificateDate(child, grade, rec.records, ctx.today);
  const words = gradeInWords(grade);
  const pdf = await renderPdf(<CertificateDoc name={child.name} gradeWords={words} date={date} />);
  const slug = child.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student";
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="certificate-${slug}-${words.toLowerCase().replace(/ /g, "-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
