"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { NAV_ITEMS, type NavItem } from "./navigation";

export function AppShell() {
  const [active, setActive] = useState<NavItem>("Briefing");
  return (
    <main className="min-h-dvh overflow-x-hidden bg-parchment px-6 py-8 text-espresso md:px-10">
      <div className="mx-auto max-w-7xl">
        <nav className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-full bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10">
          <div className="rounded-full bg-espresso px-5 py-3 text-sm font-semibold text-parchment">Tour Ops Control</div>
          <div className="flex flex-wrap gap-2">
            {NAV_ITEMS.map((item) => <button key={item} onClick={() => setActive(item)} className={active === item ? "rounded-full bg-espresso px-4 py-2 text-sm text-parchment" : "rounded-full px-4 py-2 text-sm text-espresso/70 hover:bg-espresso/10"}>{item}</button>)}
          </div>
          <Button>Sync mock data</Button>
        </nav>
        <section aria-label={active} className="transition duration-500 ease-mass">
          <h1 className="max-w-5xl text-6xl font-semibold tracking-[-0.06em] md:text-8xl">{active}</h1>
          <p className="mt-4 max-w-2xl text-lg text-espresso/65">Daily tour operations briefing cockpit for risk review, timeline awareness, and controlled sheet status.</p>
        </section>
      </div>
    </main>
  );
}
