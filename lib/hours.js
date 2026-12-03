import { clinic, schedule, walkInCutoffMinutes } from "./clinic.js";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const fromMinutes = (total) =>
  `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

// "17:00" -> "5:00 PM"
export function formatTime(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

// Weekday, minutes since midnight and YYYY-MM-DD in the clinic's time zone,
// whatever time zone the server or visitor is in.
export function clinicNow(date = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: clinic.timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  return {
    day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.weekday),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
    isoDate: `${parts.year}-${parts.month}-${parts.day}`,
  };
}

// Everything the "Today at the clinic" card needs.
export function openStatus(date = new Date()) {
  const { day, minutes } = clinicNow(date);
  const today = schedule[day];
  const todayHours = today ? `${formatTime(today.open)} – ${formatTime(today.close)}` : "Closed";

  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    const cutoff = toMinutes(today.close) - walkInCutoffMinutes;
    return {
      open: true,
      headline: `Open now · closes ${formatTime(today.close)}`,
      todayHours,
      walkIns:
        minutes < cutoff
          ? `Welcome until ${formatTime(fromMinutes(cutoff))}`
          : "Finished for today, please book ahead",
    };
  }

  for (let offset = 0; offset < 7; offset++) {
    const d = (day + offset) % 7;
    const slot = schedule[d];
    if (!slot || (offset === 0 && minutes >= toMinutes(slot.open))) continue;
    const when = offset === 0 ? "today" : offset === 1 ? "tomorrow" : DAY_NAMES[d];
    return {
      open: false,
      headline: `Closed · opens ${when} at ${formatTime(slot.open)}`,
      todayHours,
      walkIns: "Book ahead below and we will call you",
    };
  }
  return { open: false, headline: "Closed", todayHours, walkIns: "Please call the clinic" };
}

// A real calendar date (rejects 2026-02-31, which Date silently rolls to March 3).
export function parseIsoDate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const date = new Date(`${iso}T12:00:00Z`);
  return date.toISOString().slice(0, 10) === iso ? date : null;
}

export function isOpenOn(iso) {
  const date = parseIsoDate(iso);
  return Boolean(date && schedule[date.getUTCDay()]);
}
