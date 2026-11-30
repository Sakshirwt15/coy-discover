"use client";

import { motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import type { Direction, PublicProfile } from "@/lib/api";

const DISTANCE_THRESHOLD = 110; // px dragged before a release counts as a swipe
const VELOCITY_THRESHOLD = 500; // px/s flick

const exitVariants = {
  exit: (dir: Direction) => ({
    x: dir === "like" ? 520 : -520,
    rotate: dir === "like" ? 22 : -22,
    opacity: 0,
    transition: { duration: 0.28, ease: "easeIn" as const },
  }),
};

interface Props {
  profile: PublicProfile;
  /** Direction used by the exit animation; kept fresh by AnimatePresence `custom`. */
  exitDirection: Direction;
  onSwipe: (dir: Direction) => void;
}

export default function SwipeCard({ profile, exitDirection, onSwipe }: Props) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const nopeOpacity = useTransform(x, [-120, -20], [1, 0]);

  function handleDragEnd(_: PointerEvent | MouseEvent | TouchEvent, info: PanInfo) {
    if (info.offset.x > DISTANCE_THRESHOLD || info.velocity.x > VELOCITY_THRESHOLD) {
      onSwipe("like");
    } else if (info.offset.x < -DISTANCE_THRESHOLD || info.velocity.x < -VELOCITY_THRESHOLD) {
      onSwipe("pass");
    }
    // otherwise dragSnapToOrigin springs the card back
  }

  return (
    <motion.article
      className="card card--top"
      style={{ x, rotate }}
      drag="x"
      dragSnapToOrigin
      dragElastic={0.9}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.95 }}
      animate={{ scale: 1 }}
      variants={exitVariants}
      custom={exitDirection}
      exit="exit"
      whileTap={{ cursor: "grabbing" }}
      aria-label={`${profile.name}, ${profile.age}`}
    >
      <CardFace profile={profile} />
      <motion.div className="stamp stamp--like" style={{ opacity: likeOpacity }} aria-hidden>
        LIKE
      </motion.div>
      <motion.div className="stamp stamp--nope" style={{ opacity: nopeOpacity }} aria-hidden>
        PASS
      </motion.div>
    </motion.article>
  );
}

/** Static card used for the stack behind the top card. */
export function BackCard({ profile }: { profile: PublicProfile }) {
  return (
    <article className="card card--back" aria-hidden>
      <CardFace profile={profile} />
    </article>
  );
}

function CardFace({ profile }: { profile: PublicProfile }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="card__photo" src={profile.photo} alt="" draggable={false} />
      <div className="card__shade" />
      <div className="card__info">
        <h2 className="card__name">
          {profile.name}, <span>{profile.age}</span>
        </h2>
        <p className="card__city">{profile.city}</p>
        <p className="card__bio">{profile.bio}</p>
        <ul className="chips">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
    </>
  );
}
