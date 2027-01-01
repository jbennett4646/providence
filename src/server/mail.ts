import "server-only";

/*
 * Outgoing email. With RESEND_API_KEY set, mail goes through Resend
 * (https://resend.com). Without it, development writes the mail to the server
 * log. Production never does: a reset email holds a working sign-in link.
 */

export type Mail = { to: string; subject: string; text: string };

export async function sendMail(mail: Mail): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM ?? "Providence Home Academy <no-reply@providence-home.academy>";
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new Error("Mail not sent: RESEND_API_KEY is not set");
    console.info(`[mail] to ${mail.to}: ${mail.subject}\n${mail.text}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: mail.to, subject: mail.subject, text: mail.text }),
  });
  if (!res.ok) throw new Error(`Mail failed: ${res.status} ${await res.text()}`);
}

