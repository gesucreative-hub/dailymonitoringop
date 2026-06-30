"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { NAV_ITEMS, type NavItem } from "./navigation";

export function AppShell() {
  const [active, setActive] = useState<NavItem>("Briefing");

  const handleSync = () => {
    console.log("Sync mock data triggered");
  };

  return (
    <main className="min-h-dvh overflow-x-hidden bg-parchment px-6 py-8 text-espresso md:px-10">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-full bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10">
          <div className="rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-parchment">Tour Ops Control</div>
          <Tabs
            tabs={NAV_ITEMS}
            activeTab={active}
            onChange={(tab) => setActive(tab as NavItem)}
          />
          <Button onClick={handleSync}>Sync mock data</Button>
        </nav>
        <section aria-label={active} className="transition duration-500 ease-mass">
          <h1 className="max-w-5xl text-6xl font-semibold tracking-[-0.06em] md:text-8xl">{active}</h1>
          <p className="mt-4 max-w-2xl text-lg text-espresso/65">Daily tour operations briefing cockpit for risk review, timeline awareness, and controlled sheet status.</p>
        </section>
      </div>
    </main>
  );
}
