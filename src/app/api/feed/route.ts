import { NextResponse } from "next/server";
import { getStore } from "@/server/store";

export const dynamic = "force-dynamic";

/** GET /api/feed: profiles the user has not swiped on yet. */
export async function GET() {
  return NextResponse.json({ profiles: getStore().getFeed() });
}
