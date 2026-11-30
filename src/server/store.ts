import fs from "node:fs";
import path from "node:path";
import { SEED_PROFILES } from "./seed";
import type {
  DbShape,
  Direction,
  MatchEntry,
  PublicProfile,
  SeedProfile,
  SwipeResult,
} from "./types";

export class SwipeError extends Error {
  constructor(
    public code: "unknown_profile" | "already_swiped" | "invalid_direction",
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/** Strip server-only fields. This is the single gate every response goes through. */
export function toPublic(p: SeedProfile): PublicProfile {
  const { id, name, age, photo, bio, city, interests } = p;
  return { id, name, age, photo, bio, city, interests: [...interests] };
}

export class Store {
  constructor(
    private file: string,
    private profiles: SeedProfile[] = SEED_PROFILES,
  ) {}

  private load(): DbShape {
    try {
      const raw = fs.readFileSync(this.file, "utf8");
      const parsed = JSON.parse(raw) as DbShape;
      if (parsed && parsed.version === 1 && parsed.swipes) return parsed;
    } catch {
      // missing or corrupt file -> start fresh
    }
    return { version: 1, swipes: {} };
  }

  private save(db: DbShape): void {
    fs.mkdirSync(path.dirname(this.file), { recursive: true });
    const tmp = `${this.file}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
    fs.renameSync(tmp, this.file); // atomic replace
  }

  /** Profiles the user has not swiped on yet. */
  getFeed(): PublicProfile[] {
    const { swipes } = this.load();
    return this.profiles.filter((p) => !swipes[p.id]).map(toPublic);
  }

  /**
   * Record a swipe. A match is created only when the user likes someone who
   * has already liked them. The response for a non-match is identical whether
   * or not the other person liked the user, so nothing leaks.
   */
  swipe(profileId: string, direction: Direction): SwipeResult {
    if (direction !== "like" && direction !== "pass") {
      throw new SwipeError("invalid_direction", "direction must be 'like' or 'pass'", 400);
    }
    const profile = this.profiles.find((p) => p.id === profileId);
    if (!profile) throw new SwipeError("unknown_profile", "Profile not found", 404);

    const db = this.load();
    if (db.swipes[profileId]) {
      throw new SwipeError("already_swiped", "Already swiped on this profile", 409);
    }

    const now = new Date().toISOString();
    const matched = direction === "like" && profile.likesMe;
    const seq = Object.keys(db.swipes).length + 1; // swipes are never deleted, so this only grows
    db.swipes[profileId] = matched
      ? { direction, at: now, seq, matchedAt: now }
      : { direction, at: now, seq };
    this.save(db);

    return matched ? { matched: true, profile: toPublic(profile) } : { matched: false };
  }

  /** Mutual matches only, most recent first. */
  getMatches(): MatchEntry[] {
    const { swipes } = this.load();
    return this.profiles
      .filter((p) => swipes[p.id]?.matchedAt)
      .sort((a, b) => swipes[b.id].seq - swipes[a.id].seq)
      .map((p) => ({ profile: toPublic(p), matchedAt: swipes[p.id].matchedAt! }));
  }

  /** Demo helper: wipe all swipes. */
  reset(): void {
    this.save({ version: 1, swipes: {} });
  }
}

let singleton: Store | null = null;

/** Shared store for API routes. */
export function getStore(): Store {
  if (!singleton) {
    const file = process.env.COY_DB_PATH ?? path.join(process.cwd(), "data", "db.json");
    singleton = new Store(file);
  }
  return singleton;
}
