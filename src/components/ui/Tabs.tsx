import React from "react";
import { clsx } from "clsx";
export function Tabs({
  tabs,
  activeTab,
  onChange,
  className,
}: {
  tabs: readonly string[];
  activeTab: string;
  onChange: (tab: string) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={clsx("flex flex-wrap gap-2", className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          role="tab"
          aria-selected={activeTab === tab}
          onClick={() => onChange(tab)}
          className={clsx(
            "px-4 py-2 text-sm font-medium transition rounded-full",
            activeTab === tab
              ? "bg-espresso text-parchment"
              : "text-espresso/70 hover:bg-espresso/10"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
