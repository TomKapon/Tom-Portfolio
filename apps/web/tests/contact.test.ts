import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "../src/app/contact/route";

const originalFetch = globalThis.fetch;

function request(
  payload: unknown,
  ip = crypto.randomUUID(),
  origin = "https://www.kapon-myportfolio.com",
) {
  return new NextRequest("https://www.kapon-myportfolio.com/contact", {
    method: "POST",
    headers: {
      host: "www.kapon-myportfolio.com",
      origin,
      "content-type": "application/json",
      "x-vercel-forwarded-for": ip,
    },
    body: JSON.stringify(payload),
  });
}

const valid = {
  name: "Ada",
  email: "ada@example.org",
  message: "Hello from the contact form",
};

beforeEach(() => {
  vi.stubEnv("VERCEL_ENV", "production");
});
afterEach(() => {
  vi.unstubAllEnvs();
  globalThis.fetch = originalFetch;
  delete process.env.RESEND_API_KEY;
  delete process.env.CONTACT_FROM_EMAIL;
  delete process.env.CONTACT_TO_EMAIL;
});

describe("contact delivery", () => {
  it("validates origin and fields before contacting the provider", async () => {
    const send = vi.fn();
    globalThis.fetch = send;
    expect(
      (await POST(request(valid, undefined, "https://other.example"))).status,
    ).toBe(403);
    expect((await POST(request(valid, undefined, ""))).status).toBe(403);
    const formPost = new NextRequest(
      "https://www.kapon-myportfolio.com/contact",
      {
        method: "POST",
        headers: {
          host: "www.kapon-myportfolio.com",
          origin: "https://www.kapon-myportfolio.com",
          "content-type": "application/x-www-form-urlencoded",
        },
        body: "name=Ada&email=ada%40example.org&message=Hello+from+another+form",
      },
    );
    expect((await POST(formPost)).status).toBe(415);
    expect((await POST(request({ ...valid, email: "invalid" }))).status).toBe(
      400,
    );
    expect((await POST(request(null))).status).toBe(400);
    expect((await POST(request({ ...valid, website: "bot" }))).status).toBe(
      400,
    );
    expect(
      (await POST(request({ ...valid, message: "a".repeat(13_000) }))).status,
    ).toBe(413);
    expect(send).not.toHaveBeenCalled();
  });

  it("uses only the configured recipient and reply address, and confirms provider acceptance", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.CONTACT_TO_EMAIL = "recipient@example.org";
    process.env.CONTACT_FROM_EMAIL = "Tom <contact@verified.example>";
    const send = vi
      .fn()
      .mockImplementation(
        async () =>
          new Response(JSON.stringify({ id: "email-id" }), { status: 200 }),
      );
    globalThis.fetch = send;
    const first = await POST(request({ ...valid, to: "other@example.org" }));
    expect(await first.clone().text()).not.toContain("recipient@example.org");
    const second = await POST(request(valid));
    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
      from: "Tom <contact@verified.example>",
      to: ["recipient@example.org"],
      reply_to: valid.email,
    });
    expect(send.mock.calls[0][1].headers["Idempotency-Key"]).toBe(
      send.mock.calls[1][1].headers["Idempotency-Key"],
    );
  });

  it.each([undefined, "", "invalid", "first@example.org,second@example.org"])(
    "fails closed for an unavailable or invalid recipient %s",
    async (recipient) => {
      process.env.RESEND_API_KEY = "test-key";
      process.env.CONTACT_FROM_EMAIL = "contact@example.org";
      if (recipient === undefined) delete process.env.CONTACT_TO_EMAIL;
      else process.env.CONTACT_TO_EMAIL = recipient;
      const send = vi.fn();
      globalThis.fetch = send;
      expect((await POST(request(valid))).status).toBe(503);
      expect(send).not.toHaveBeenCalled();
    },
  );
  it("keeps errors and rate limits distinct from success", async () => {
    process.env.RESEND_API_KEY = "test-key";
    process.env.CONTACT_TO_EMAIL = "recipient@example.org";
    process.env.CONTACT_FROM_EMAIL = "contact@verified.example";
    globalThis.fetch = vi
      .fn()
      .mockResolvedValue(new Response("{}", { status: 500 }));
    const ip = crypto.randomUUID();
    for (let attempt = 0; attempt < 5; attempt++)
      expect((await POST(request(valid, ip))).status).toBe(502);
    const blocked = await POST(request(valid, ip));
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});

it("handles escaped text, streamed UTF-8 limits and recovery after an outage", async () => {
  const ip = crypto.randomUUID();
  const send = vi
    .fn()
    .mockRejectedValueOnce(new Error("down"))
    .mockResolvedValueOnce(Response.json({ id: "ok" }));
  globalThis.fetch = send;
  for (let i = 0; i < 6; i++)
    expect((await POST(request(valid, ip))).status).toBe(503);
  process.env.RESEND_API_KEY = "test-key";
  process.env.CONTACT_FROM_EMAIL = "sender@example.org";
  process.env.CONTACT_TO_EMAIL = "recipient@example.org";
  for (const message of [
    "界".repeat(4000),
    String.fromCharCode(1).repeat(2200),
  ])
    expect((await POST(request({ ...valid, message }, ip))).status).toBe(413);
  expect((await POST(request(valid, ip))).status).toBe(502);
  expect((await POST(request(valid, ip))).status).toBe(200);
  expect(send).toHaveBeenCalledTimes(2);
});
