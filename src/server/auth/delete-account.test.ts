import { eq } from "drizzle-orm";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { importCatalog } from "@/db/catalog";
import { connect, connectPglite, migrate, type Db } from "@/db/client";
import { addChild } from "@/db/households";
import { attendanceDays, calendarBreaks, children, coops, enrollments, filings, households, passwordResets, reportNotes, sessions, users } from "@/db/schema";
import { createParent, createSession, requestReset, setStudentLogin } from "./accounts";
import { coveredHouseholds, deleteAccount, type StripeForDeletion } from "./delete-account";

let db: Db;
const PASSWORD = "correct horse battery";
let n = 0;
const uniq = () => `${Date.now()}${++n}`;

beforeAll(async () => {
  const url = process.env.TEST_DATABASE_URL;
  db = url ? await connect(url) : await connectPglite();
  await migrate(db);
  await importCatalog(db);
}, 30_000);

async function family(stripeCustomerId?: string) {
  const made = await createParent(db, { email: `del${uniq()}@example.com`, password: PASSWORD, householdName: "Leaving", state: "GA" });
  const child = await addChild(db, made.household.id, { name: "Ann", grade: 3 });
  if (stripeCustomerId) await db.update(households).set({ stripeCustomerId }).where(eq(households.id, made.household.id));
  return { ...made, child };
}

const exists = async (id: string) => (await db.select().from(households).where(eq(households.id, id))).length === 1;

function fakeStripe(subs: { id: string; status: string }[] = [], open: string[] = []) {
  return {
    subscriptions: { list: vi.fn(async () => ({ data: subs })), cancel: vi.fn(async () => ({})) },
    checkout: { sessions: { list: vi.fn(async () => ({ data: open.map((id) => ({ id })) })), expire: vi.fn(async () => ({})) } },
  };
}
const asStripe = (s: ReturnType<typeof fakeStripe>) => s as unknown as StripeForDeletion;

describe("deleting an account", () => {
  it("removes the household and everything kept for it, and no one else's", async () => {
    const { user, household, child } = await family();
    const other = await family();
    const older = await addChild(db, household.id, { name: "Ben", grade: 7 });
    await setStudentLogin(db, household.id, older.id, `ben${uniq()}`, PASSWORD);
    await createSession(db, user.id);
    await requestReset(db, user.email!);
    await db.insert(attendanceDays).values({ childId: child.id, date: "2026-10-01", routineMins: 270 });
    await db.insert(reportNotes).values({ childId: child.id, schoolYear: "2026-08-01", subject: "Reading", note: "Reads well." });
    await db.insert(filings).values({ householdId: household.id, form: "declaration", schoolYear: "2026-08-01", filedOn: "2026-08-20" });
    await db.insert(calendarBreaks).values({ householdId: household.id, label: "Trip", from: "2026-11-02", to: "2026-11-06" });

    expect(await deleteAccount(db, null, user.id, PASSWORD)).toBe("deleted");

    expect(await exists(household.id)).toBe(false);
    expect(await db.select().from(users).where(eq(users.householdId, household.id))).toHaveLength(0);
    expect(await db.select().from(children).where(eq(children.householdId, household.id))).toHaveLength(0);
    expect(await db.select().from(enrollments).where(eq(enrollments.childId, child.id))).toHaveLength(0);
    expect(await db.select().from(attendanceDays).where(eq(attendanceDays.childId, child.id))).toHaveLength(0);
    expect(await db.select().from(reportNotes).where(eq(reportNotes.childId, child.id))).toHaveLength(0);
    expect(await db.select().from(filings).where(eq(filings.householdId, household.id))).toHaveLength(0);
    expect(await db.select().from(calendarBreaks).where(eq(calendarBreaks.householdId, household.id))).toHaveLength(0);
    expect(await db.select().from(sessions).where(eq(sessions.userId, user.id))).toHaveLength(0);
    expect(await db.select().from(passwordResets).where(eq(passwordResets.userId, user.id))).toHaveLength(0);

    expect(await exists(other.household.id)).toBe(true);
    expect(await db.select().from(children).where(eq(children.householdId, other.household.id))).toHaveLength(1);
  });

  it("needs the parent's password, and refuses a student", async () => {
    const { user, household } = await family(`cus_${uniq()}`);
    const stripe = fakeStripe([{ id: "sub_1", status: "active" }]);
    expect(await deleteAccount(db, asStripe(stripe), user.id, "not the password")).toBe("wrong-password");
    const older = await addChild(db, household.id, { name: "Cal", grade: 8 });
    await setStudentLogin(db, household.id, older.id, `cal${uniq()}`, PASSWORD);
    const [student] = await db.select().from(users).where(eq(users.childId, older.id));
    expect(await deleteAccount(db, asStripe(stripe), student.id, PASSWORD)).toBe("wrong-password");
    expect(stripe.subscriptions.cancel).not.toHaveBeenCalled();
    expect(await exists(household.id)).toBe(true);
  });

  it("cancels what is still running at Stripe", async () => {
    const customer = `cus_${uniq()}`;
    const { user, household } = await family(customer);
    const stripe = fakeStripe(
      [
        { id: "sub_active", status: "active" },
        { id: "sub_late", status: "past_due" },
        { id: "sub_old", status: "canceled" },
      ],
      ["cs_open"],
    );
    expect(await deleteAccount(db, asStripe(stripe), user.id, PASSWORD)).toBe("deleted");
    expect(stripe.subscriptions.list).toHaveBeenCalledWith({ customer, status: "all", limit: 100 });
    expect(stripe.subscriptions.cancel.mock.calls).toEqual([["sub_active"], ["sub_late"]]);
    expect(stripe.checkout.sessions.expire.mock.calls).toEqual([["cs_open"]]);
    expect(await exists(household.id)).toBe(false);
  });

  it("deletes nothing when billing can't be stopped", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { user, household } = await family(`cus_${uniq()}`);
    const stripe = fakeStripe([{ id: "sub_1", status: "active" }]);
    stripe.subscriptions.cancel.mockRejectedValueOnce(new Error("Stripe is down"));
    expect(await deleteAccount(db, asStripe(stripe), user.id, PASSWORD)).toBe("billing-failed");
    expect(await deleteAccount(db, null, user.id, PASSWORD)).toBe("billing-failed");
    expect(await exists(household.id)).toBe(true);
    vi.restoreAllMocks();
  });

  it("leaves a co-op's families their own accounts", async () => {
    const owner = await family();
    const member = await family();
    const [coop] = await db.insert(coops).values({ name: "St. Anne’s", ownerHouseholdId: owner.household.id, inviteCode: `T${uniq()}` }).returning();
    for (const f of [owner, member]) await db.update(households).set({ coopId: coop.id }).where(eq(households.id, f.household.id));
    expect(await coveredHouseholds(db, owner.household.id)).toBe(1);
    expect(await coveredHouseholds(db, member.household.id)).toBe(0);
    expect(await deleteAccount(db, null, owner.user.id, PASSWORD)).toBe("deleted");
    expect(await db.select().from(coops).where(eq(coops.id, coop.id))).toHaveLength(0);
    const [left] = await db.select().from(households).where(eq(households.id, member.household.id));
    expect(left.coopId).toBeNull();
  });
});
