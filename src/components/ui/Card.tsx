import React from "react";
import { clsx } from "clsx";
export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <section className={clsx("rounded-[2rem] bg-white/45 p-2 shadow-briefing ring-1 ring-espresso/10", className)}><div className="rounded-[1.55rem] bg-[#fffaf1] p-5 shadow-insetHighlight">{children}</div></section>;
}
