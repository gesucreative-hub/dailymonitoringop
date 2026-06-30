import React from "react";
import { clsx } from "clsx";
export function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "amber" | "rust" | "sage" }) {
  const tones = { neutral: "bg-espresso/10 text-espresso", amber: "bg-amber/15 text-[#6f4c16]", rust: "bg-rust/15 text-[#7c2f1d]", sage: "bg-sage/15 text-[#324431]" };
  return <span className={clsx("rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]", tones[tone])}>{children}</span>;
}
