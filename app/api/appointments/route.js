import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { validateAppointment } from "../../../lib/validate.js";

export const runtime = "nodejs";

const WEBHOOK_TIMEOUT_MS = 8000;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, errors: { body: "Request body must be valid JSON." } },
      { status: 400 }
    );
  }

  const result = validateAppointment(body);
  if (!result.ok) {
    // Silently accept honeypot hits so bots get no signal.
    if (result.errors.body === "Request rejected.") {
      return NextResponse.json({ ok: true, id: randomUUID() }, { status: 201 });
    }
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 400 });
  }

  const booking = {
    id: randomUUID(),
    receivedAt: new Date().toISOString(),
    source: "website",
    ...result.data,
  };

  const webhookUrl = process.env.BOOKING_WEBHOOK_URL;
  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.BOOKING_WEBHOOK_SECRET
            ? { "x-webhook-secret": process.env.BOOKING_WEBHOOK_SECRET }
            : {}),
        },
        body: JSON.stringify(booking),
        signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
      });
      if (!response.ok) {
        console.error("Booking webhook returned", response.status);
        return NextResponse.json(
          { ok: false, message: "We could not save your request. Please call the clinic." },
          { status: 502 }
        );
      }
    } catch (err) {
      console.error("Booking webhook failed:", err);
      return NextResponse.json(
        { ok: false, message: "We could not save your request. Please call the clinic." },
        { status: 502 }
      );
    }
  } else if (process.env.NODE_ENV === "production") {
    // Fail closed: don't write patient details to hosted logs, and don't pretend the request was kept.
    console.error("BOOKING_WEBHOOK_URL is not set; booking", booking.id, "was not saved.");
    return NextResponse.json(
      { ok: false, message: "Online booking is not available right now. Please call the clinic." },
      { status: 503 }
    );
  } else {
    // Development only: log so test bookings are visible.
    console.log("New appointment request (no BOOKING_WEBHOOK_URL set):", booking);
  }

  return NextResponse.json({ ok: true, id: booking.id }, { status: 201 });
}
