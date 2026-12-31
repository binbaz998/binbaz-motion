import { FormEvent } from "react";
import { BRAND, COLLABORATIONS, VIDEO_TYPES } from "../data";
import { collaborationLabel, whatsappHref } from "../lib/format";
import type { InquiryState } from "../types";

interface ContactProps {
  inquiry: InquiryState;
  onChange: (next: InquiryState) => void;
}

export function Contact({ inquiry, onChange }: ContactProps) {
  const update = (field: keyof InquiryState, value: string) => {
    onChange({ ...inquiry, [field]: value });
  };

  const buildMessage = () => {
    const lines = [
      "Hello Shahbaz, I'd like to start a project with Binbaz Motion.",
      "",
      `Name: ${inquiry.name || "Not provided"}`,
      `Video type: ${inquiry.videoType || "Not specified"}`,
      `Collaboration: ${inquiry.collaboration ? collaborationLabel(inquiry.collaboration) : "Not specified"}`,
      `Preferred language: ${inquiry.language || "Not specified"}`,
      `Video length: ${inquiry.length || "Not specified"}`,
      "",
      "Project brief:",
      inquiry.brief || "Not provided",
    ];
    return lines.join("\n");
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    window.open(whatsappHref(buildMessage()), "_blank", "noopener,noreferrer");
  };

  return (
    <section className="section contact" id="contact">
      <div className="section-head">
        <p className="eyebrow">Contact</p>
        <h2>Let’s make your next video.</h2>
        <p>Tell me what you want to create, and let’s shape the right approach.</p>
      </div>
      <div className="contact-grid">
        <div className="contact-card">
          <p className="eyebrow">Primary contact</p>
          <h3>WhatsApp</h3>
          <a href={BRAND.whatsappUrl} target="_blank" rel="noreferrer">
            {BRAND.whatsappDisplay}
          </a>
          <p className="eyebrow">Email</p>
          <a href={BRAND.emailUrl}>{BRAND.email}</a>
          <p className="contact-note">
            The form prepares a WhatsApp message. It does not send anything until you continue in
            WhatsApp.
          </p>
        </div>
        <form className="inquiry-form" onSubmit={onSubmit}>
          <label>
            Name
            <input
              required
              value={inquiry.name}
              onChange={(event) => update("name", event.target.value)}
              autoComplete="name"
            />
          </label>
          <label>
            Video type
            <select
              required
              value={inquiry.videoType}
              onChange={(event) => update("videoType", event.target.value)}
            >
              <option value="">Select a video type</option>
              {VIDEO_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>
          <label>
            Collaboration option
            <select
              required
              value={inquiry.collaboration}
              onChange={(event) => update("collaboration", event.target.value)}
            >
              <option value="">Select an option</option>
              {COLLABORATIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label>
            Preferred language
            <select value={inquiry.language} onChange={(event) => update("language", event.target.value)}>
              <option value="">Optional</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="Arabic">Arabic</option>
            </select>
          </label>
          <label>
            Video length
            <input
              value={inquiry.length}
              onChange={(event) => update("length", event.target.value)}
              placeholder="Optional, for example 30 seconds or 8 minutes"
            />
          </label>
          <label className="full">
            Project brief
            <textarea
              required
              rows={5}
              value={inquiry.brief}
              onChange={(event) => update("brief", event.target.value)}
            />
          </label>
          <div className="form-actions">
            <button className="btn btn-primary" type="submit">
              Continue on WhatsApp
            </button>
            <a className="btn btn-ghost" href={BRAND.emailUrl}>
              Email instead
            </a>
          </div>
        </form>
      </div>
    </section>
  );
}
