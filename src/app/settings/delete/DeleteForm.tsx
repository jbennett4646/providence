"use client";

import { useActionState } from "react";
import styles from "@/components/auth/Auth.module.css";
import { Field } from "@/components/auth/Field";
import { cx, ui } from "@/components/ui/Controls";
import { deleteMyAccount, type DeleteState } from "./actions";
import own from "./page.module.css";

export function DeleteForm() {
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteMyAccount, {});
  return (
    <form action={action} className={cx(ui.card, styles.form)}>
      <label className={own.sure}>
        <input type="checkbox" name="sure" required />
        <span>I’ve kept any records I need, and I understand this can’t be undone.</span>
      </label>
      <Field label="Your password" name="password" type="password" autoComplete="current-password" required maxLength={200} />
      {state.error && (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      )}
      <div className={styles.actions}>
        <button type="submit" className={cx(ui.btn, own.delete)} disabled={pending}>
          {pending ? "Deleting…" : "Delete the account for good"}
        </button>
      </div>
    </form>
  );
}
