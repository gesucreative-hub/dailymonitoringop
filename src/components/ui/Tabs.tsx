import React from "react";
import { clsx } from "clsx";
export function Tabs({ tabs, activeTab, onChange }: { tabs: string[]; activeTab: string; onChange: (tab: string) => void }) {
  return (
    <div className="flex gap-2 border-b border-espresso/10 pb-2">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={clsx(
            "px-4 py-2 text-sm font-medium transition",
            activeTab === tab ? "border-b-2 border-espresso text-espresso" : "text-espresso/60 hover:text-espresso"
          )}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
