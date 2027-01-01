"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { deleteAccount } from "@/server/auth/delete-account";
import { clearFailures, isLocked, recordFailure } from "@/server/auth/limiter";
import { billingEnabled, stripe } from "@/server/billing/stripe";
import { sendMail } from "@/server/mail";
import { endSession, requireParent } from "@/server/session";

export type DeleteState = { error?: string };

export async function deleteMyAccount(_prev: DeleteState, form: FormData): Promise<DeleteState> {
  const { user } = await requireParent();
  const key = `delete:${user.id}`;
  if (form.get("sure") !== "on") return { error: "Tick the box to confirm." };
  if (isLocked(key)) return { error: "Too many tries. Wait fifteen minutes, or reset your password." };
  const result = await deleteAccount(await getDb(), billingEnabled() ? stripe() : null, user.id, String(form.get("password") ?? "").slice(0, 200));
  if (result === "wrong-password") {
    recordFailure(key);
    return { error: "That password isn’t right. Nothing was deleted." };
  }
  if (result === "billing-failed") {
    return { error: "We couldn’t finish cancelling your plan with Stripe, so your account and records are still here. Try again in a few minutes, or write to us." };
  }
  clearFailures(key);
  await endSession();
  if (user.email) {
    await sendMail({
      to: user.email,
      subject: "Your Providence Home Academy account is deleted",
      text: "Your Providence Home Academy account, and every record kept for your children, has been deleted. If you had a plan with us, it is cancelled and you won’t be charged again.\n\nIf you didn’t ask for this, write to josh@joshwbennett.com.",
    }).catch((e) => console.error("Deletion email failed", e instanceof Error ? e.message : "unknown error"));
  }
  revalidatePath("/", "layout");
  redirect("/sign-in?deleted=1");
}
