# Coy Discover

A swipe-based **Discover** tab built for the Coy SDE intern assignment. A simple tab bar has a blank **Home** tab and the working **Discover** tab. Matches live inside Discover (Swipe / Matches toggle).

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js 14 (App Router) + React 18 + TypeScript | Preferred stack in the brief; mobile-first |
| Animations / gestures | framer-motion | Drag gestures, spring snap-back, exit animations |
| Backend | Next.js API routes | One repo, one deploy, no separate server |
| Data | JSON file (`data/db.json`) with atomic writes | Zero setup; persists across reloads and restarts |
| Tests | Vitest | Fast unit tests of the backend core |

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # backend unit tests
npm run build && npm start   # production
```

Open it in a phone-sized viewport (browser devtools) for drag gestures. On desktop, use the ✕ / ♥ buttons or the ← / → arrow keys.

`data/db.json` is created on first swipe. Use **Reset demo data** on the empty-state screen (or `POST /api/reset`) to start over.

## API

All routes are under `/api`.

| Route | Description |
| --- | --- |
| `GET /api/feed` | Profiles the user has not swiped on yet |
| `POST /api/swipe` | Body `{ "profileId": "p01", "direction": "like" \| "pass" }`. Returns `{ matched: boolean, profile? }`. `profile` is present only on a match |
| `GET /api/matches` | Mutual matches only, newest first |
| `POST /api/reset` | Demo helper: clears swipes and matches |
| `GET /api/photo/:id` | Placeholder SVG photo |

Errors: `400` bad input, `404` unknown profile, `409` already swiped.

## How the requirements are met

- **30+ profiles:** 32 seeded in `src/server/seed.ts` (name, age, photo, bio, city/college, interests). Nine of them have already liked the logged-in user, so matches are easy to demo (e.g. Aanya, Meera, Rohan, Naina, Riya, Pooja, Samar, Ayaan, Esha).
- **Swipe never repeats:** every swipe is persisted server-side and `/feed` filters on it. The client also removes the card optimistically and restores it if the save fails.
- **Matching only when mutual:** a match is created only when the user *likes* someone whose seed record has `likesMe: true`.
- **Privacy, the core promise:**
  - `likesMe` exists only in server-side seed data. Every response goes through `toPublic()`, which strips it.
  - A pass and a non-matching like return the identical response `{ "matched": false }`, so the API can't be used to probe who liked you.
  - Profiles who liked you look exactly like everyone else in the feed (no ordering or flag that hints at it).
  - A tested guarantee: the string `likesMe` never appears in feed or matches output.
- **Persistence:** swipes live in `data/db.json`, written atomically (temp file + rename). Corrupt or missing files fall back to a clean state.
- **Empty state:** "You're all caught up" screen with links to Matches.
- **Feedback:** LIKE / PASS stamps fade in as you drag, the card rotates, flies off on release, and an "It's a match!" screen appears on a mutual like.

## Project layout

```
src/
  app/
    page.tsx, layout.tsx, globals.css
    api/{feed,swipe,matches,reset,photo/[id]}/route.ts
  components/   TabBar, Discover, SwipeCard, MatchOverlay, MatchesView
  lib/api.ts    typed fetch client
  server/       store.ts (logic + persistence), seed.ts, types.ts
tests/store.test.ts
```

## Design notes and trade-offs

- **Single user:** no auth, per the brief. A real version would key swipes by user id and add a unique `(userId, targetId)` constraint.
- **JSON file store:** fine for a demo. It is not safe across multiple server instances or serverless deploys (read-only/ephemeral disk), so swap `Store` for SQLite/Postgres in production. The `Store` class is the only thing that touches storage, so that's a contained change.
- **Seeded "likes me":** stands in for other real users' swipes. In production a match check would be a lookup in a `swipes` table for the reverse row.
- **Timing side channel:** matched and unmatched responses could in theory differ slightly in latency. Acceptable for a prototype; worth equalizing in production.

---

# Part A: Using the app and two core feature suggestions

## What I did in the app (app.getcoy.com)

- Logged in with phone OTP and landed on the Home screen: "Find out if your crush likes you back" (add them, we notify them anonymously, they add you, it's a match).
- Added a crush by phone number. The free plan shows **1/3 slots** and a "Get more slots" row (I only looked, did not buy).
- Sent my crush an anonymous note. The chat explains that the crush sees me as a **"Secret Admirer"** until we both add each other, and that **I can write more only once they reply**.
- Bottom navigation: Home, Chats, Profile.

## What I noticed

1. A note is a **one-shot message**: after sending it, I cannot write again until the crush replies. I wrote "u r my crush" because I didn't know what to say.
2. After sending, the only feedback is "You sent them a note". There is no way to tell whether the crush was notified, has seen it, or has even joined Coy.
3. Small UI bug: the chat's intro text shows a raw HTML entity, "You&apos;re anonymous here", instead of "You're".

## Feature 1: Note writing help (suggestions and preview)

**What:** While writing a note, show 3-4 tappable starters in different tones (sweet, funny, simple) and a short preview/"Are you sure?" step before sending.

**Why it's required:** Since the note is the only message I get before the crush replies, it carries all the pressure. Users either freeze and send something throwaway (like mine) or don't send anything. A better first note raises the reply rate, and a reply is what unlocks the conversation and the match, which is the core value of Coy.

## Feature 2: Crush status (delivered / seen / not on Coy yet) with a reminder

**What:** Show a simple status on each crush card and note: "Delivered", "Seen" or "Not on Coy yet", plus a "Remind them" button after a few days. It must never reveal whether the crush added the user, so Coy's privacy promise stays intact.

**Why it's required:** A match only happens if the crush also joins and acts. Right now, after adding someone and sending a note, the user gets no feedback and may assume the app is broken, then leave. Clear status and a gentle reminder keep users engaged, bring more crushes onto the app (growth) and make the wait feel intentional instead of silent.

## Bonus: bug report

The chat intro displays `&apos;` as raw text ("You&apos;re anonymous here"). The apostrophe is not decoded when the message is rendered, so it should be decoded or the string stored as a plain apostrophe.
