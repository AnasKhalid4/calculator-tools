"use client";
export function ContactDraft() {
  return (
    <form className="contact-form" onSubmit={(event) => event.preventDefault()}>
      <p>
        <strong>Demo contact form</strong> — message delivery is not connected yet.
      </p>
      <label htmlFor="contact-name">Your name</label>
      <input id="contact-name" name="name" autoComplete="name" maxLength={120} />
      <label htmlFor="contact-email">Your email</label>
      <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} />
      <label htmlFor="contact-subject">Subject</label>
      <input id="contact-subject" name="subject" maxLength={200} />
      <label htmlFor="contact-details">Message</label>
      <textarea id="contact-details" name="message" maxLength={5000} />
      <p className="field-hint">
        For a calculation question, use fictional numbers and include the tool name.
      </p>
      <button className="button" type="submit" disabled>
        Send message (demo)
      </button>
      <p className="small">
        These fields are a preview only. Nothing is sent or saved to a server.
      </p>
    </form>
  );
}
