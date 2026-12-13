import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

export const runtime = "nodejs";

const maxBody = 12_000;
const limits = new Map<string, { count: number; until: number }>();
const emailPattern = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function reply(message: string, status: number) {
  return NextResponse.json(
    { message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin)
    return reply("Please reload and try again.", 403);
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    return reply("Please reload and try again.", 415);
  if (Number(request.headers.get("content-length") ?? 0) > maxBody)
    return reply("Your message is too long.", 413);
  let raw: string;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply("Please check the form and try again.", 400);
    const parts: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBody) {
        await reader.cancel();
        return reply("Your message is too long.", 413);
      }
      parts.push(value);
    }
    raw = new TextDecoder("utf-8", { fatal: true }).decode(
      Buffer.concat(parts),
    );
  } catch {
    return reply("Please try again.", 400);
  }
  let input: Record<string, unknown>;
  try {
    input = JSON.parse(raw);
    if (!input || typeof input !== "object" || Array.isArray(input))
      return reply("Please check the form and try again.", 400);
  } catch {
    return reply("Please check the form and try again.", 400);
  }
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const email = typeof input.email === "string" ? input.email.trim() : "";
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (input.website) return reply("Please check the form and try again.", 400);
  if (
    name.length < 2 ||
    name.length > 100 ||
    email.length > 254 ||
    !emailPattern.test(email) ||
    message.length < 10 ||
    message.length > 5000 ||
    /[\r\n]/.test(name + email)
  )
    return reply(
      "Please enter a name, valid email and message of at least 10 characters.",
      400,
    );

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = createHash("sha256").update(ip).digest("hex");
  const now = Date.now();
  const previous = limits.get(key);
  const entry =
    previous && previous.until > now
      ? previous
      : { count: 0, until: now + 60 * 60_000 };
  if (entry.count >= 5)
    return reply("Please wait before sending another message.", 429);
  entry.count++;
  limits.set(key, entry);
  if (limits.size > 5000) {
    for (const [id, value] of limits) if (value.until <= now) limits.delete(id);
    if (limits.size > 5000) limits.delete(limits.keys().next().value!);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const recipient = process.env.CONTACT_TO_EMAIL;
  if (
    !apiKey ||
    !from ||
    !recipient ||
    !emailPattern.test(recipient) ||
    /[,;]/.test(recipient)
  )
    return reply(
      "Contact is temporarily unavailable. Please try again later.",
      503,
    );
  const payload = {
    from,
    to: [recipient],
    reply_to: email,
    subject: `Portfolio contact from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
  };
  const idempotencyKey = createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok)
      return reply("Your message could not be sent. Please try again.", 502);
    const result: unknown = await response.json();
    if (
      !result ||
      typeof result !== "object" ||
      !("id" in result) ||
      typeof result.id !== "string"
    )
      return reply(
        "Your message could not be confirmed. Please try again.",
        502,
      );
    return reply("Thanks. Your message was sent.", 200);
  } catch {
    return reply("Your message could not be sent. Please try again.", 502);
  }
}
