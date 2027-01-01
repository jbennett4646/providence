import { and, count, eq, ne } from "drizzle-orm";
import type Stripe from "stripe";
import type { Db } from "@/db/client";
import { coops, households, users } from "@/db/schema";
import { verifyPassword } from "./crypto";

/*
 * A parent deleting the household's account. Billing stops first: if Stripe
 * can't be reached nothing is deleted, so no family is charged for an account
 * that is gone. Everything else hangs off the household row and goes with it
 * (children and their records, logins, sessions, forms, and any co-op it owns,
 * whose member households keep their own accounts).
 */

/** The parts of the Stripe client used here, so tests can stand in for it. */
export type StripeForDeletion = {
  subscriptions: {
    list(p: { customer: string; status: "all"; limit: number }): PromiseLike<{ data: Pick<Stripe.Subscription, "id" | "status">[] }>;
    cancel(id: string): PromiseLike<unknown>;
  };
  checkout: {
    sessions: {
      list(p: { customer: string; status: "open"; limit: number }): PromiseLike<{ data: { id: string }[] }>;
      expire(id: string): PromiseLike<unknown>;
    };
  };
};

export type DeleteResult = "deleted" | "wrong-password" | "billing-failed";

const ENDED = new Set(["canceled", "incomplete_expired"]);

/** End every subscription and unfinished checkout of a customer. Stripe keeps its payment history. */
export async function stopBilling(stripe: StripeForDeletion, customer: string) {
  // Checkouts first, so one can't be completed after the subscriptions are listed.
  const open = await stripe.checkout.sessions.list({ customer, status: "open", limit: 100 });
  for (const s of open.data) await stripe.checkout.sessions.expire(s.id);
  const subs = await stripe.subscriptions.list({ customer, status: "all", limit: 100 });
  for (const s of subs.data) if (!ENDED.has(s.status)) await stripe.subscriptions.cancel(s.id);
}

export async function deleteAccount(db: Db, stripe: StripeForDeletion | null, userId: string, password: string): Promise<DeleteResult> {
  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user || user.role !== "parent" || !(await verifyPassword(password, user.passwordHash))) return "wrong-password";
  const [h] = await db.select().from(households).where(eq(households.id, user.householdId));
  if (h?.stripeCustomerId) {
    try {
      if (!stripe) throw new Error("Stripe is not configured");
      await stopBilling(stripe, h.stripeCustomerId);
    } catch (e) {
      console.error("Account deletion stopped: billing could not be cancelled", e instanceof Error ? e.message : "unknown error");
      return "billing-failed";
    }
  }
  await db.delete(households).where(eq(households.id, user.householdId));
  return "deleted";
}

/** How many other households are covered by the co-op this household owns. */
export async function coveredHouseholds(db: Db, householdId: string): Promise<number> {
  const [row] = await db
    .select({ n: count() })
    .from(households)
    .innerJoin(coops, eq(coops.id, households.coopId))
    .where(and(eq(coops.ownerHouseholdId, householdId), ne(households.id, householdId)));
  return row?.n ?? 0;
}
