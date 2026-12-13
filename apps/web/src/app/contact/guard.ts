import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";
import { profile } from "../../content/profile";

export function allowedOrigin({ headers, nextUrl }: NextRequest) {
  const origin = headers.get("origin");
  const host = headers.get("host");
  if (!origin || !host) return false;
  // A reverse proxy must preserve the public Host. Never infer trust from forwarding headers.
  if (process.env.VERCEL_ENV === "preview") {
    return (
      /^[a-z0-9-]+\.vercel\.app$/.test(host) &&
      [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].includes(host) &&
      origin === "https://" + host
    );
  }
  if (origin === profile.origin && origin === "https://" + host) return true;
  // Next normalizes a loopback request URL to localhost. Still require the actual
  // authority and port to match the browser exactly.
  const port = nextUrl.port ? ":" + nextUrl.port : "";
  return (
    !process.env.VERCEL_ENV &&
    nextUrl.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(nextUrl.hostname) &&
    ["localhost" + port, "127.0.0.1" + port].includes(host) &&
    origin === "http://" + host
  );
}

// Local backstop for provider calls, including failed attempts. Each process has its own budget.
export function contactLimiter() {
  const limits = new Map<string, { count: number; until: number }>();
  return (ip: string, now = Date.now()) => {
    const key = createHash("sha256").update(ip).digest("hex");
    const previous = limits.get(key);
    const entry =
      previous && previous.until > now
        ? previous
        : { count: 0, until: now + 3_600_000 };
    if (entry.count >= 5) return Math.ceil((entry.until - now) / 1000);
    if (!previous && limits.size >= 5000) {
      for (const [id, value] of limits)
        if (value.until <= now) limits.delete(id);
      if (limits.size >= 5000) return 60;
    }
    entry.count++;
    limits.set(key, entry);
    return 0;
  };
}
