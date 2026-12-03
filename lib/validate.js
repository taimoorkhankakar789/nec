import { visitReasons } from "./clinic.js";
import { clinicNow, isOpenOn, parseIsoDate } from "./hours.js";

const NAME_MAX = 80;
const NOTES_MAX = 500;

// Returns { ok: true, data } with cleaned values, or { ok: false, errors }.
// `now` is injectable so tests can pin the clock.
export function validateAppointment(input, now = new Date()) {
  const errors = {};

  if (!input || typeof input !== "object") {
    return { ok: false, errors: { body: "Request body must be a JSON object." } };
  }

  // Honeypot: real users never fill this hidden field. Bots often do.
  if (typeof input.website === "string" && input.website.trim() !== "") {
    return { ok: false, errors: { body: "Request rejected." } };
  }

  const name = String(input.name ?? "").trim();
  if (name.length < 2 || name.length > NAME_MAX) {
    errors.name = `Name must be between 2 and ${NAME_MAX} characters.`;
  }

  const phone = String(input.phone ?? "").trim();
  const digits = phone.replace(/\D/g, "");
  if (!/^\+?[0-9 ()-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
    errors.phone = "Enter a valid phone number.";
  }

  const reason = String(input.reason ?? "").trim();
  if (!visitReasons.includes(reason)) {
    errors.reason = "Choose a reason for your visit.";
  }

  let day = null;
  if (input.day) {
    const iso = String(input.day);
    if (!parseIsoDate(iso)) {
      errors.day = "Enter a valid date.";
    } else if (iso < clinicNow(now).isoDate) {
      // ISO dates compare correctly as strings; "today" is the clinic's today, not the server's.
      errors.day = "Pick today or a future date.";
    } else if (!isOpenOn(iso)) {
      errors.day = "We are closed that day. Please pick another date.";
    } else {
      day = iso;
    }
  }

  const notes = String(input.notes ?? "").trim();
  if (notes.length > NOTES_MAX) {
    errors.notes = `Notes must be ${NOTES_MAX} characters or fewer.`;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: { name, phone, reason, day, notes },
  };
}
