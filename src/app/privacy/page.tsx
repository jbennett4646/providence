import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MarketingFooter } from "@/components/marketing/MarketingFooter";
import styles from "./page.module.css";

/*
 * What this page says is drawn from what the code stores and where it sends it.
 * Change it in the same commit as: a new column in src/db/schema.ts, a new
 * cookie, a new outside service, or any analytics. Then move EFFECTIVE forward.
 */

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Providence Home Academy keeps about your family, why, who handles it, and how to have it removed.",
};

const EFFECTIVE = "January 1, 2027";
const EMAIL = "josh@joshwbennett.com";

function Write({ children = "write to us" }: { children?: ReactNode }) {
  return (
    <a href={`mailto:${EMAIL}`} className={styles.link}>
      {children}
    </a>
  );
}

const inShort = [
  ["We never sell it.", "No advertising, no analytics and no tracking of your family across other sites."],
  ["The parent holds the account.", "Through Grade 5, children have no login and give us nothing themselves."],
  ["We keep what the school needs.", "Your account, your children’s lessons and attendance, and the details your state forms ask for."],
  ["You can have it removed.", "Take a child off, or delete the whole account, yourself in Settings."],
];

type Row = { what: string; details: ReactNode; why: string };

const collected: Row[] = [
  {
    what: "Your account",
    details: "Household name, email address, state, and when you last signed in. Your password is stored only in a scrambled form that we can’t read.",
    why: "To sign you in and keep your household’s record separate from everyone else’s.",
  },
  {
    what: "Your children",
    details: "Each child’s name, grade, where they are in each course, and whether you teach on screen or on paper. Date of birth only if you add it for the state forms.",
    why: "To show the right lessons and keep each child’s record.",
  },
  {
    what: "School records",
    details:
      "Lessons finished, school days and minutes taught, days marked sick or travel, term check scores, booklets printed, your calendar and breaks, and the notes you write for the annual progress report. For a standardized test we keep only the date, never the score.",
    why: "To plan the next lesson, count your 180 days, and produce your records, certificates and reports.",
  },
  {
    what: "State form details",
    details: "The teaching parent’s name, your home-study address and county, your phone number, your children’s dates of birth, and the date you filed.",
    why: "To fill in your Declaration of Intent. You can leave these blank until you want the form.",
  },
  {
    what: "Billing",
    details: "Your plan, its status and renewal date, and Stripe’s reference numbers for your household. You enter your card on Stripe’s own page, so we never receive or store the card number.",
    why: "To take payment and keep the app open while your plan is active.",
  },
  {
    what: "Technical details",
    details: "Like nearly every website, our hosting company’s systems receive your IP address, browser type and the pages requested. We also briefly count failed sign-ins.",
    why: "To deliver the site, fix faults and slow down anyone guessing passwords.",
  },
  {
    what: "Messages",
    details: "Your email address and whatever you choose to tell us when you write.",
    why: "To answer you.",
  },
];

const services: { name: string; body: string }[] = [
  { name: "Vercel", body: "Hosts the site, so everything you send or view passes through it." },
  { name: "Neon", body: "Holds the database where your account and your children’s records are stored." },
  { name: "Stripe", body: "Takes payments. We send it your household name, email address and an account number, never your children’s names or records." },
  { name: "Resend", body: "Delivers account emails, such as password-reset links. It receives your email address and the message." },
];

type Section = { id: string; label: string; body: ReactNode };

const sections: Section[] = [
  {
    id: "collect",
    label: "What we collect",
    body: (
      <>
        <p>Nearly all of it is typed in by you, the parent. We don’t buy information about your family or gather it from anywhere else.</p>
        <dl className={styles.rows}>
          {collected.map((r) => (
            <div key={r.what} className={styles.row}>
              <dt>{r.what}</dt>
              <dd>
                {r.details}
                <span className={styles.why}>{r.why}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p>
          Progress notes are free writing. Please leave out anything the report doesn’t need, such as medical details or Social Security numbers. We never ask for either.
        </p>
      </>
    ),
  },
  {
    id: "children",
    label: "Your children",
    body: (
      <>
        <p>
          The academy is used by parents. Through Grade 5 a child has no login, and what we know about your child is what you enter. You can see all of it, correct it, or have it
          deleted.
        </p>
        <p>
          Student logins begin in Grade 6, and only a parent can create one, in Settings. We keep the username you choose, a scrambled password and the last sign-in. The student
          page has nowhere for a child to type in or publish personal information. A parent can remove the login at any time.
        </p>
        <p>
          We don’t knowingly collect personal information directly from a child under 13 without a parent’s permission. If you think a child has given us some,{" "}
          <Write /> and we’ll delete it.
        </p>
      </>
    ),
  },
  {
    id: "share",
    label: "Who handles it",
    body: (
      <>
        <p>We don’t sell or rent your information, or share it for advertising. These companies handle parts of it so the academy can run:</p>
        <dl className={styles.rows}>
          {services.map((s) => (
            <div key={s.name} className={styles.row}>
              <dt>{s.name}</dt>
              <dd>{s.body}</dd>
            </div>
          ))}
        </dl>
        <p>
          <strong>Your parish or co-op.</strong> If a group’s plan covers you, the household that pays for it sees how many households have joined. It can’t see your name, your
          children or your records. You will see the name of that household or group.
        </p>
        <p>
          <strong>The state.</strong> We prepare your forms, but we don’t send them. You decide what to file and when.
        </p>
        <p>
          <strong>The law.</strong> We may disclose information if a law, subpoena or court order requires it, or to protect someone’s safety.
        </p>
        <p>The people who run the academy may look at an account when that’s needed to help you or to fix a fault.</p>
      </>
    ),
  },
  {
    id: "cookies",
    label: "Cookies",
    body: (
      <>
        <p>We set two cookies, both needed for the app to work. Neither follows you to other sites.</p>
        <dl className={styles.rows}>
          <div className={styles.row}>
            <dt>Sign-in</dt>
            <dd>Keeps you signed in for up to 30 days. Signing out removes it.</dd>
          </div>
          <div className={styles.row}>
            <dt>Chosen child</dt>
            <dd>Remembers which child you were last looking at, for up to a year. Signing out removes it too.</dd>
          </div>
        </dl>
        <p>
          Because we don’t track you across sites, and don’t let other companies do it here, the site works the same whether or not your browser sends a “Do Not Track” signal.
          Stripe’s payment pages set their own cookies under Stripe’s policy.
        </p>
      </>
    ),
  },
  {
    id: "keep",
    label: "How long we keep it",
    body: (
      <>
        <p>
          <strong>While you have an account,</strong> we keep your records so that they build into a full history of your children’s schooling.
        </p>
        <p>
          <strong>If your plan ends,</strong> we keep them so you can come back to them, until you delete the account.
        </p>
        <p>
          <strong>When you delete your account,</strong> it and every child’s records are removed at once. Copies in our database host’s backups may last a little longer before they
          expire. Stripe and our own books keep payment records for as long as tax and accounting law requires.
        </p>
        <p>Password-reset links stop working after two hours.</p>
      </>
    ),
  },
  {
    id: "choices",
    label: "Your choices",
    body: (
      <>
        <ul className={styles.list}>
          <li>
            <strong>See and correct it.</strong> Your children’s records, your household details and your state form details can all be viewed and changed in the app.
          </li>
          <li>
            <strong>Take a copy.</strong> Print your records and download your state forms from Records, or ask us for a copy of what we hold.
          </li>
          <li>
            <strong>Remove a child.</strong> In Settings, choose Remove beside their name. It deletes every record kept for them, at once and for good. To remove the only child on
            an account, delete the account.
          </li>
          <li>
            <strong>Delete everything.</strong> In Settings, choose Delete the account. It takes effect at once, can’t be undone, and cancels your plan. Print your records first, since
            your state may expect you to keep them.
          </li>
        </ul>
        <p>
          If your plan has ended, sign in and you’ll find the delete link under Plan and billing. If you can’t sign in, or need anything else here done for you, <Write /> from the
          email address on the account. There’s no charge, and these choices are the same for every family, in every state.
        </p>
      </>
    ),
  },
  {
    id: "security",
    label: "How we protect it",
    body: (
      <>
        <p>
          The site is served over an encrypted connection. Passwords are never stored as you typed them, repeated wrong guesses are locked out for a time, and each household can open
          only its own records.
        </p>
        <p>No system is perfectly safe. If a breach ever exposes your family’s information, we’ll tell you as the law requires. Please use a password you don’t use elsewhere.</p>
      </>
    ),
  },
  {
    id: "changes",
    label: "Changes",
    body: (
      <p>
        If this policy changes, we’ll post the new one here with a new date. If a change affects how we use or share what you’ve already given us, we’ll email you before it takes
        effect.
      </p>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    body: (
      <p>
        Providence Home Academy, Georgia, United States. For any question or request about privacy, email <Write>{EMAIL}</Write>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main data-screen-label="Privacy policy">
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.kicker}>Privacy policy</div>
          <h1 className={styles.title}>What we keep about your family, and why.</h1>
          <p className={styles.lede}>You’re trusting us with your children’s names and their schooling. This page says plainly what we do with them.</p>
          <p className={styles.date}>In effect from {EFFECTIVE}</p>
        </div>
      </section>
      <div className={styles.body}>
        <section className={styles.short} aria-labelledby="in-short">
          <h2 id="in-short" className={styles.shortLabel}>
            In short
          </h2>
          <div className={styles.shortGrid}>
            {inShort.map(([head, text]) => (
              <div key={head}>
                <h3 className={styles.shortHead}>{head}</h3>
                <p className={styles.shortText}>{text}</p>
              </div>
            ))}
          </div>
        </section>
        {sections.map((s) => (
          <section key={s.id} id={s.id} className={styles.group}>
            <h2 className={styles.groupLabel}>{s.label}</h2>
            <div className={styles.prose}>{s.body}</div>
          </section>
        ))}
      </div>
      <MarketingFooter>
        <span>providence-home.academy</span>
      </MarketingFooter>
    </main>
  );
}
