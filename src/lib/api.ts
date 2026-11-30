import type { Direction, MatchEntry, PublicProfile, SwipeResult } from "@/server/types";

export type { Direction, MatchEntry, PublicProfile, SwipeResult };

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { cache: "no-store", ...init });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      msg = (await res.json()).error ?? msg;
    } catch {
      /* ignore */
    }
    throw new ApiError(msg, res.status);
  }
  return res.json() as Promise<T>;
}

export const api = {
  feed: () => request<{ profiles: PublicProfile[] }>("/api/feed").then((r) => r.profiles),
  matches: () => request<{ matches: MatchEntry[] }>("/api/matches").then((r) => r.matches),
  swipe: (profileId: string, direction: Direction) =>
    request<SwipeResult>("/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId, direction }),
    }),
  reset: () => request<{ ok: true }>("/api/reset", { method: "POST" }),
};
