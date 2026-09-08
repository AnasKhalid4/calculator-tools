"use client";
import { useState } from "react";
import { contactEmail, contactHref, operatorName } from "@/lib/public-contact";

export function ContactDetails() {
  const [message, setMessage] = useState("");
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setMessage("Email address copied. Paste it into your email app to write your message.");
    } catch {
      setMessage("Select and copy the email address above, then paste it into your email app.");
    }
  }
  return (
    <section className="contact-details" aria-labelledby="contact-operator">
      <h2 id="contact-operator">Contact {operatorName}</h2>
      <p>
        <a href={contactHref}>{contactEmail}</a>
      </p>
      <div className="actions">
        <a className="button" href={contactHref}>
          Write an email ↗
        </a>
        <button type="button" className="button secondary" onClick={copyEmail}>
          Copy email address
        </button>
      </div>
      <p className="small muted">
        The button opens your email app. You can also copy the address and write from anywhere.
      </p>
      <output className="status-message" aria-live="polite">
        {message}
      </output>
    </section>
  );
}
