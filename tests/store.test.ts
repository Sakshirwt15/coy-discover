import { afterEach, beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Store, SwipeError } from "@/server/store";
import { SEED_PROFILES } from "@/server/seed";

let dir: string;
let file: string;

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-test-"));
  file = path.join(dir, "db.json");
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

const likers = SEED_PROFILES.filter((p) => p.likesMe);
const nonLikers = SEED_PROFILES.filter((p) => !p.likesMe);

describe("seed data", () => {
  it("has at least 30 complete profiles", () => {
    expect(SEED_PROFILES.length).toBeGreaterThanOrEqual(30);
    for (const p of SEED_PROFILES) {
      expect(p.name).toBeTruthy();
      expect(p.age).toBeGreaterThanOrEqual(18);
      expect(p.photo).toBeTruthy();
      expect(p.bio).toBeTruthy();
      expect(p.city).toBeTruthy();
      expect(p.interests.length).toBeGreaterThan(0);
    }
  });

  it("has unique ids and some profiles that already like the user", () => {
    expect(new Set(SEED_PROFILES.map((p) => p.id)).size).toBe(SEED_PROFILES.length);
    expect(likers.length).toBeGreaterThanOrEqual(5);
    expect(nonLikers.length).toBeGreaterThan(0);
  });
});

describe("feed", () => {
  it("returns every profile initially", () => {
    expect(new Store(file).getFeed()).toHaveLength(SEED_PROFILES.length);
  });

  it("never exposes likesMe", () => {
    const feed = new Store(file).getFeed();
    for (const p of feed) expect(p).not.toHaveProperty("likesMe");
    expect(JSON.stringify(feed)).not.toContain("likesMe");
  });

  it("removes swiped profiles for both like and pass", () => {
    const s = new Store(file);
    s.swipe(nonLikers[0].id, "like");
    s.swipe(likers[0].id, "pass");
    const ids = s.getFeed().map((p) => p.id);
    expect(ids).not.toContain(nonLikers[0].id);
    expect(ids).not.toContain(likers[0].id);
    expect(ids).toHaveLength(SEED_PROFILES.length - 2);
  });

  it("ends up empty when everything is swiped", () => {
    const s = new Store(file);
    for (const p of SEED_PROFILES) s.swipe(p.id, "pass");
    expect(s.getFeed()).toEqual([]);
  });
});

describe("matching", () => {
  it("matches only on mutual like", () => {
    const s = new Store(file);
    const r = s.swipe(likers[0].id, "like");
    expect(r.matched).toBe(true);
    expect(r.profile?.id).toBe(likers[0].id);
    expect(r.profile).not.toHaveProperty("likesMe");
  });

  it("does not match when the other person has not liked the user", () => {
    const r = new Store(file).swipe(nonLikers[0].id, "like");
    expect(r).toEqual({ matched: false });
  });

  it("does not match on pass, even if they liked the user", () => {
    const s = new Store(file);
    expect(s.swipe(likers[0].id, "pass")).toEqual({ matched: false });
    expect(s.getMatches()).toEqual([]);
  });

  it("gives identical responses for pass and non-matching like (no leak)", () => {
    const s = new Store(file);
    expect(s.swipe(nonLikers[0].id, "like")).toEqual(s.swipe(nonLikers[1].id, "pass"));
  });

  it("lists only mutual matches, newest first", () => {
    const s = new Store(file);
    s.swipe(nonLikers[0].id, "like");
    s.swipe(likers[0].id, "like");
    s.swipe(likers[1].id, "like");
    const ids = s.getMatches().map((m) => m.profile.id);
    expect(ids).toEqual([likers[1].id, likers[0].id]);
    expect(JSON.stringify(s.getMatches())).not.toContain("likesMe");
  });
});

describe("validation", () => {
  it("rejects duplicate swipes with 409", () => {
    const s = new Store(file);
    s.swipe(nonLikers[0].id, "pass");
    try {
      s.swipe(nonLikers[0].id, "like");
      throw new Error("should have thrown");
    } catch (e) {
      expect(e).toBeInstanceOf(SwipeError);
      expect((e as SwipeError).status).toBe(409);
    }
  });

  it("rejects unknown profiles with 404", () => {
    expect(() => new Store(file).swipe("nope", "like")).toThrow(SwipeError);
  });

  it("rejects bad directions with 400", () => {
    // @ts-expect-error testing runtime validation
    expect(() => new Store(file).swipe(nonLikers[0].id, "superlike")).toThrow(SwipeError);
  });
});

describe("persistence", () => {
  it("survives a new Store instance on the same file (page reload)", () => {
    const a = new Store(file);
    a.swipe(likers[0].id, "like");
    a.swipe(nonLikers[0].id, "pass");

    const b = new Store(file);
    expect(b.getMatches().map((m) => m.profile.id)).toEqual([likers[0].id]);
    expect(b.getFeed()).toHaveLength(SEED_PROFILES.length - 2);
  });

  it("recovers from a corrupt file", () => {
    fs.writeFileSync(file, "{not json");
    expect(new Store(file).getFeed()).toHaveLength(SEED_PROFILES.length);
  });

  it("reset clears everything", () => {
    const s = new Store(file);
    s.swipe(likers[0].id, "like");
    s.reset();
    expect(s.getMatches()).toEqual([]);
    expect(s.getFeed()).toHaveLength(SEED_PROFILES.length);
  });
});
