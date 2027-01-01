import { afterEach, describe, expect, it, vi } from "vitest";
import { sendMail } from "./mail";

const mail = { to: "a@example.com", subject: "Reset", text: "https://example.com/reset?token=secret" };

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("sendMail without a Resend key", () => {
  it("fails in production without logging the message", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);
    await expect(sendMail(mail)).rejects.toThrow(/RESEND_API_KEY/);
    expect(log).not.toHaveBeenCalled();
  });

  it("writes the message to the log in development", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    const log = vi.spyOn(console, "info").mockImplementation(() => undefined);
    await sendMail(mail);
    expect(log.mock.calls[0][0]).toContain(mail.text);
  });
});
