export type Direction = "like" | "pass";

/** What the client is allowed to see. Never contains `likesMe`. */
export interface PublicProfile {
  id: string;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  interests: string[];
}

/** Server-only seed record. `likesMe` must never leave the server. */
export interface SeedProfile extends PublicProfile {
  likesMe: boolean;
}

export interface SwipeRecord {
  direction: Direction;
  at: string; // ISO timestamp
  /** Monotonic counter; breaks ties when two swipes share a timestamp. */
  seq: number;
  /** Set only when this swipe produced a mutual match. */
  matchedAt?: string;
}

export interface DbShape {
  version: 1;
  /** profileId -> swipe */
  swipes: Record<string, SwipeRecord>;
}

export interface SwipeResult {
  matched: boolean;
  /** Present only when matched === true. */
  profile?: PublicProfile;
}

export interface MatchEntry {
  profile: PublicProfile;
  matchedAt: string;
}
