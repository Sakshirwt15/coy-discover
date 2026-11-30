import { NextResponse } from "next/server";
import { getStore } from "@/server/store";

export const dynamic = "force-dynamic";

/** POST /api/reset: demo helper that clears all swipes and matches. */
export async function POST() {
  getStore().reset();
  return NextResponse.json({ ok: true });
}
