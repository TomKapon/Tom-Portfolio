"use client";

import { maxContactBytes, serializeContact } from "../lib/contact";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";

// React uses the server snapshot until hydration attaches the JSON submit handler.
const subscribe = () => () => {};

export function ContactForm() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  const busy = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const body = serializeContact(form);
    if (new TextEncoder().encode(body).byteLength > maxContactBytes) {
      setStatus(
        "Please shorten your message. The entire form must fit in 12,000 bytes, including special characters.",
      );
      return;
    }
    busy.current = true;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        redirect: "error",
      });
      const result = await response.json();
      if (typeof result?.message !== "string")
        throw new Error("Invalid response");
      if (response.status === 200 && body !== serializeContact(form)) {
        setStatus(
          "Your earlier message was sent. Your changes are still a draft.",
        );
      } else {
        setStatus(result.message);
        if (response.status === 200) form.reset();
      }
    } catch {
      setStatus("Your message could not be sent. Please try again.");
    } finally {
      busy.current = false;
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
          disabled={!hydrated}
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
          disabled={!hydrated}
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
          disabled={!hydrated}
          minLength={10}
          maxLength={5000}
          rows={5}
          required
        />
      </label>
      <div className="contact-honeypot" aria-hidden="true">
        <label>
          Website
          <input
            name="website"
            disabled={!hydrated}
            tabIndex={-1}
            autoComplete="off"
          />
        </label>
      </div>
      <button
        className="button button--primary"
        type="submit"
        disabled={!hydrated || sending}
      >
        {sending ? "Sending…" : "Send message"}
      </button>
      <p role="status" aria-live="polite">
        {hydrated ? status : "This form requires JavaScript."}
      </p>
    </form>
  );
}
