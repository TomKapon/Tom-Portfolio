// Loaded only in the local Playwright web server. Intercept the provider before Next wraps fetch.
const original = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname !== "api.resend.com") return original(input, init);
  const request = new Request(input, init);
  const { text, to } = await request.json();
  if (
    url.href !== "https://api.resend.com/emails" ||
    request.method !== "POST" ||
    request.headers.get("authorization") !== "Bearer fake-key" ||
    to.length !== 1 ||
    to[0] !== process.env.CONTACT_TO_EMAIL
  )
    return new Response(null, { status: 400 });
  if (text.includes("Reject this delivery"))
    return Response.json({ message: to[0] }, { status: 503 });
  if (text.includes("Delay this delivery"))
    await new Promise((resolve) => setTimeout(resolve, 1400));
  return Response.json({ id: "accepted" });
};
