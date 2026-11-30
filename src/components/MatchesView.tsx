"use client";

import type { MatchEntry } from "@/lib/api";

export default function MatchesView({
  matches,
  onBackToSwipe,
}: {
  matches: MatchEntry[];
  onBackToSwipe: () => void;
}) {
  if (matches.length === 0) {
    return (
      <div className="empty">
        <div className="empty__emoji" aria-hidden>
          💌
        </div>
        <h2>No matches yet</h2>
        <p>A match appears here only when you and someone else have both liked each other.</p>
        <button className="btn btn--primary" onClick={onBackToSwipe}>
          Start swiping
        </button>
      </div>
    );
  }

  return (
    <ul className="matches">
      {matches.map(({ profile, matchedAt }) => (
        <li key={profile.id} className="matches__item">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={profile.photo} alt="" className="matches__photo" />
          <div className="matches__text">
            <strong>
              {profile.name}, {profile.age}
            </strong>
            <span>{profile.city}</span>
            <small>Matched {new Date(matchedAt).toLocaleDateString()}</small>
          </div>
        </li>
      ))}
    </ul>
  );
}
