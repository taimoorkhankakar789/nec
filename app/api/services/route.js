import { NextResponse } from "next/server";
import { clinic, services, doctors, hours } from "../../../lib/clinic.js";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({ clinic, services, doctors, hours });
}
