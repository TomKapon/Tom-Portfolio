"use client";

import { useState, type FormEvent } from "react";

export function ContactForm() {
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.get("name"),
          email: fields.get("email"),
          message: fields.get("message"),
          website: fields.get("website"),
        }),
      });
      const result: { message: string } = await response.json();
      setStatus(result.message);
      if (response.ok && !fields.get("website")) form.reset();
    } catch {
      setStatus("Your message could not be sent. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      className="contact-form"
      method="post"
      action="/contact"
      onSubmit={submit}
    >
      <label>
        Name
        <input
          name="name"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      <label>
        Message
        <textarea
          name="message"
          minLength={10}
          maxLength={5000}
          rows={5}
          required
        />
      </label>
      <div className="contact-honeypot" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <button
        className="button button--primary"
        type="submit"
        disabled={sending}
      >
        {sending ? "Sending…" : "Send message"}
      </button>
      <p role="status" aria-live="polite">
        {status}
      </p>
    </form>
  );
}
