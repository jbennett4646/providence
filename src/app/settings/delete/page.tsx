import type { Metadata } from "next";
import Link from "next/link";
import styles from "@/components/auth/Auth.module.css";
import { Screen } from "@/components/Screen";
import { ui } from "@/components/ui/Controls";
import { getDb } from "@/db/client";
import { subscriptionOpen } from "@/lib/domain/billing";
import { coveredHouseholds } from "@/server/auth/delete-account";
import { householdHasAccess, requireParent } from "@/server/session";
import { DeleteForm } from "./DeleteForm";
import own from "./page.module.css";

export const metadata: Metadata = { title: "Delete your account" };

/** Open to any signed-in parent, whether or not their plan is active. */
export default async function DeleteAccountPage() {
  const { household: h } = await requireParent();
  const covered = await coveredHouseholds(await getDb(), h.id);
  const inApp = !!h.onboardedAt && (await householdHasAccess(h));
  const names = h.children.map((c) => c.name);
  return (
    <Screen label="Delete account">
      <div className={styles.wrap}>
        <Link href={inApp ? "/settings" : "/billing"} className={ui.back}>
          {inApp ? "← Settings" : "← Plan and billing"}
        </Link>
        <div className={styles.kicker}>{h.name}</div>
        <h1 className={styles.title}>Delete your account</h1>
        <p className={styles.lede}>This happens at once, and we can’t bring anything back afterward.</p>
        <ul className={own.list}>
          <li>
            {names.length ? `Every record kept for ${new Intl.ListFormat("en", { type: "conjunction" }).format(names)} is deleted` : "Your household’s records are deleted"}: lessons, attendance, term
            checks, notes and state form details.
          </li>
          <li>Your login, and any student logins, stop working.</li>
          {subscriptionOpen(h.subscriptionStatus) && <li>Your plan is cancelled and you won’t be charged again. The rest of the current month isn’t refunded automatically.</li>}
          {covered > 0 && (
            <li>
              Your plan covers {covered} other {covered === 1 ? "household" : "households"}. They keep their records, but will need a plan of their own.
            </li>
          )}
          <li>
            Your state may expect you to keep attendance and progress reports.{" "}
            {inApp ? (
              <>
                Print them from <Link href="/records">Records</Link> first.
              </>
            ) : (
              <>
                If you need a copy, <a href="mailto:josh@joshwbennett.com">write to us</a> before deleting.
              </>
            )}
          </li>
        </ul>
        <DeleteForm />
      </div>
    </Screen>
  );
}
