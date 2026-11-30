"use client";

import { motion } from "framer-motion";
import type { PublicProfile } from "@/lib/api";

interface Props {
  profile: PublicProfile;
  onContinue: () => void;
  onViewMatches: () => void;
}

export default function MatchOverlay({ profile, onContinue, onViewMatches }: Props) {
  return (
    <motion.div
      className="match"
      role="dialog"
      aria-modal="true"
      aria-label="It's a match"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="match__body"
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <h2 className="match__title">It&apos;s a match!</h2>
        <p className="match__sub">You and {profile.name} liked each other.</p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="match__photo" src={profile.photo} alt={profile.name} />
        <div className="match__actions">
          <button className="btn btn--primary" onClick={onViewMatches} autoFocus>
            View matches
          </button>
          <button className="btn btn--ghost" onClick={onContinue}>
            Keep swiping
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
