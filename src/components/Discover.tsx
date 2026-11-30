"use client";

import { AnimatePresence } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, type Direction, type MatchEntry, type PublicProfile } from "@/lib/api";
import MatchesView from "./MatchesView";
import MatchOverlay from "./MatchOverlay";
import SwipeCard, { BackCard } from "./SwipeCard";

type Status = "loading" | "error" | "ready";
type View = "swipe" | "matches";

export default function Discover({ active = true }: { active?: boolean }) {
  const [status, setStatus] = useState<Status>("loading");
  const [queue, setQueue] = useState<PublicProfile[]>([]);
  const [matches, setMatches] = useState<MatchEntry[]>([]);
  const [view, setView] = useState<View>("swipe");
  const [exitDir, setExitDir] = useState<Direction>("pass");
  const [pendingMatches, setPendingMatches] = useState<PublicProfile[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Mirrors `queue` so rapid taps never act on a stale closure.
  const queueRef = useRef<PublicProfile[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();

  const setQ = useCallback((next: PublicProfile[]) => {
    queueRef.current = next;
    setQueue(next);
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const [feed, m] = await Promise.all([api.feed(), api.matches()]);
      setQ(feed);
      setMatches(m);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [setQ]);

  useEffect(() => {
    load();
    return () => clearTimeout(toastTimer.current);
  }, [load]);

  const commit = useCallback(
    (direction: Direction) => {
      const top = queueRef.current[0];
      if (!top) return;

      // Remove optimistically so the card can never be shown twice.
      setExitDir(direction);
      setQ(queueRef.current.slice(1));

      api
        .swipe(top.id, direction)
        .then(async (res) => {
          if (res.matched && res.profile) {
            setPendingMatches((p) => [...p, res.profile!]);
            setMatches(await api.matches());
          }
        })
        .catch((e: unknown) => {
          if (e instanceof ApiError && e.status === 409) return; // already recorded: stay removed
          setQ([top, ...queueRef.current]); // put it back so the swipe isn't silently lost
          showToast("Couldn't save that swipe. Try again.");
        });
    },
    [setQ, showToast],
  );

  const overlayOpen = pendingMatches.length > 0;

  // Desktop keyboard support: ← pass, → like.
  useEffect(() => {
    if (!active || view !== "swipe" || overlayOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") commit("like");
      if (e.key === "ArrowLeft") commit("pass");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, view, overlayOpen, commit]);

  const resetDemo = async () => {
    try {
      await api.reset();
      setPendingMatches([]);
      await load();
      setView("swipe");
    } catch {
      showToast("Couldn't reset demo data.");
    }
  };

  const top = queue[0];
  const next = queue[1];

  return (
    <div className="discover">
      <header className="discover__header">
        <h1>Discover</h1>
        <div className="seg" role="tablist" aria-label="Discover views">
          <button
            role="tab"
            aria-selected={view === "swipe"}
            className={view === "swipe" ? "is-active" : ""}
            onClick={() => setView("swipe")}
          >
            Swipe
          </button>
          <button
            role="tab"
            aria-selected={view === "matches"}
            className={view === "matches" ? "is-active" : ""}
            onClick={() => setView("matches")}
          >
            Matches{matches.length > 0 && <span className="badge">{matches.length}</span>}
          </button>
        </div>
      </header>

      <div className="discover__body">
        {status === "loading" && <div className="center muted">Loading profiles…</div>}

        {status === "error" && (
          <div className="empty">
            <h2>Something went wrong</h2>
            <p>We couldn&apos;t load your feed.</p>
            <button className="btn btn--primary" onClick={load}>
              Try again
            </button>
          </div>
        )}

        {status === "ready" && view === "matches" && (
          <MatchesView matches={matches} onBackToSwipe={() => setView("swipe")} />
        )}

        {status === "ready" && view === "swipe" && (
          <>
            {top ? (
              <>
                <div className="stack">
                  {next && <BackCard key={`back-${next.id}`} profile={next} />}
                  <AnimatePresence custom={exitDir}>
                    <SwipeCard key={top.id} profile={top} exitDirection={exitDir} onSwipe={commit} />
                  </AnimatePresence>
                </div>
                <div className="actions">
                  <button
                    className="round round--pass"
                    onClick={() => commit("pass")}
                    aria-label="Pass"
                    title="Pass (←)"
                  >
                    ✕
                  </button>
                  <button
                    className="round round--like"
                    onClick={() => commit("like")}
                    aria-label="Like"
                    title="Like (→)"
                  >
                    ♥
                  </button>
                </div>
              </>
            ) : (
              <div className="empty">
                <div className="empty__emoji" aria-hidden>
                  ✨
                </div>
                <h2>You&apos;re all caught up</h2>
                <p>No more profiles for now. Check back later for new people.</p>
                <button className="btn btn--primary" onClick={() => setView("matches")}>
                  View matches ({matches.length})
                </button>
                <button className="btn btn--text" onClick={resetDemo}>
                  Reset demo data
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <AnimatePresence>
        {overlayOpen && (
          <MatchOverlay
            key={pendingMatches[0].id}
            profile={pendingMatches[0]}
            onContinue={() => setPendingMatches((p) => p.slice(1))}
            onViewMatches={() => {
              setPendingMatches([]);
              setView("matches");
            }}
          />
        )}
      </AnimatePresence>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
