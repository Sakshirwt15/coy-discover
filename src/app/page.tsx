"use client";

import { useState } from "react";
import Discover from "@/components/Discover";
import TabBar, { type Tab } from "@/components/TabBar";

export default function Page() {
  const [tab, setTab] = useState<Tab>("discover");

  return (
    <div className="shell">
      <main className="shell__main">
        {/* Home is intentionally blank: the real Coy experience lives here. */}
        {tab === "home" && <section className="home-blank" aria-label="Home" />}
        {/* Discover stays mounted so swipe state survives tab switches. */}
        <div hidden={tab !== "discover"} className="shell__pane">
          <Discover active={tab === "discover"} />
        </div>
      </main>
      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}
