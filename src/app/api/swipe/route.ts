import { NextResponse } from "next/server";
import { getStore, SwipeError } from "@/server/store";

export const dynamic = "force-dynamic";

/** POST /api/swipe  body: { profileId: string, direction: "like" | "pass" } */
export async function POST(req: Request) {
  let body: { profileId?: unknown; direction?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body.profileId !== "string" || typeof body.direction !== "string") {
    return NextResponse.json(
      { error: "profileId and direction are required strings" },
      { status: 400 },
    );
  }

  try {
    const result = getStore().swipe(body.profileId, body.direction as "like" | "pass");
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof SwipeError) {
      return NextResponse.json({ error: e.message, code: e.code }, { status: e.status });
    }
    throw e;
  }
}
