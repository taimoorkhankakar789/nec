import { test } from "node:test";
import assert from "node:assert/strict";
import { openStatus, isOpenOn, parseIsoDate } from "./hours.js";
import { validateAppointment } from "./validate.js";

// Karachi is UTC+5 all year. 2026-12-05 = Saturday, 12-06 = Sunday, 12-07 = Monday.
const pk = (iso) => new Date(`${iso}+05:00`);

test("open on a weekday afternoon, with walk-in cutoff", () => {
  const s = openStatus(pk("2026-12-07T14:00"));
  assert.equal(s.open, true);
  assert.equal(s.headline, "Open now · closes 8:00 PM");
  assert.equal(s.walkIns, "Welcome until 7:30 PM");
});

test("last half hour: open, but walk-ins finished", () => {
  const s = openStatus(pk("2026-12-07T19:45"));
  assert.equal(s.open, true);
  assert.match(s.walkIns, /Finished/);
});

test("before opening says 'opens today'", () => {
  assert.equal(openStatus(pk("2026-12-07T07:00")).headline, "Closed · opens today at 9:00 AM");
});

test("Saturday evening skips closed Sunday to Monday", () => {
  const s = openStatus(pk("2026-12-05T18:00"));
  assert.equal(s.open, false);
  assert.equal(s.headline, "Closed · opens Monday at 9:00 AM");
});

test("Sunday shows closed and opens tomorrow", () => {
  const s = openStatus(pk("2026-12-06T11:00"));
  assert.equal(s.todayHours, "Closed");
  assert.equal(s.headline, "Closed · opens tomorrow at 9:00 AM");
});

test("uses clinic time, not server time: 23:30 UTC Sunday is Monday 4:30 AM in Karachi", () => {
  assert.equal(openStatus(new Date("2026-12-06T23:30:00Z")).headline, "Closed · opens today at 9:00 AM");
});

test("impossible and closed dates", () => {
  assert.equal(parseIsoDate("2026-02-31"), null);
  assert.equal(parseIsoDate("2028-02-29")?.toISOString().slice(0, 10), "2028-02-29");
  assert.equal(isOpenOn("2026-12-06"), false);
  assert.equal(isOpenOn("2026-12-07"), true);
});

test("booking validation uses the schedule and clinic-local today", () => {
  const base = { name: "Sara", phone: "0300 1234567", reason: "Vaccination" };
  const now = pk("2026-12-05T10:00");
  assert.match(validateAppointment({ ...base, day: "2026-12-06" }, now).errors.day, /closed/);
  assert.match(validateAppointment({ ...base, day: "2027-02-31" }, now).errors.day, /valid date/);
  assert.match(validateAppointment({ ...base, day: "2026-12-04" }, now).errors.day, /future/);
  assert.equal(validateAppointment({ ...base, day: "2026-12-05" }, now).ok, true);
  assert.equal(validateAppointment({ ...base, day: "2026-12-07" }, now).ok, true);
});
