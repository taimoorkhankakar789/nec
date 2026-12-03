"use client";

import { useState } from "react";
import { visitReasons } from "../lib/clinic.js";

const EMPTY = { name: "", phone: "", reason: visitReasons[0], day: "", notes: "", website: "" };

export default function BookingForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  function update(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function onSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", text: "" });
    setErrors({});

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json().catch(() => ({}));

      if (response.ok && data.ok) {
        setValues(EMPTY);
        setStatus({
          type: "ok",
          text: "Thank you. We have your request and will call you to confirm.",
        });
      } else if (response.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus({ type: "bad", text: "Please check the highlighted fields." });
      } else {
        setStatus({
          type: "bad",
          text: data.message || "Something went wrong. Please try again or call the clinic.",
        });
      }
    } catch {
      setStatus({
        type: "bad",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label>
        Full name
        <input name="name" value={values.name} onChange={update} autoComplete="name" required />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </label>

      <label>
        Phone number
        <input name="phone" type="tel" value={values.phone} onChange={update} autoComplete="tel" required />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </label>

      <label>
        Reason for visit
        <select name="reason" value={values.reason} onChange={update}>
          {visitReasons.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </select>
        {errors.reason && <span className="field-error">{errors.reason}</span>}
      </label>

      <label>
        Preferred day
        <input name="day" type="date" value={values.day} onChange={update} />
        {errors.day && <span className="field-error">{errors.day}</span>}
      </label>

      <label>
        Anything we should know?
        <textarea name="notes" value={values.notes} onChange={update} />
        {errors.notes && <span className="field-error">{errors.notes}</span>}
      </label>

      {/* Honeypot field: hidden from people, filled in by most bots. */}
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update} />
        </label>
      </div>

      {errors.body && <span className="field-error">{errors.body}</span>}

      <button className="btn" type="submit" disabled={submitting}>
        {submitting ? "Sending…" : "Request appointment"}
      </button>

      <div className={`form-status ${status.type}`} role="status" aria-live="polite">
        {status.text}
      </div>
    </form>
  );
}
