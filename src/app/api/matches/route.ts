import { NextResponse } from "next/server";
import { getStore } from "@/server/store";

export const dynamic = "force-dynamic";

/** GET /api/matches: mutual matches only. */
export async function GET() {
  return NextResponse.json({ matches: getStore().getMatches() });
}
