import React from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export function SourceSetup({ onConnect }: { onConnect?: () => void }) {
  const handleLinkSheet = () => {
    alert("Please navigate to the Settings workspace to configure Google Sheet ID and credentials, then return to Dashboard to Sync.");
  };

  return (
    <div className="mt-8">
      <Card>
        <div className="max-w-xl">
          <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Connect a source</h2>
          <p className="mt-3 text-base text-espresso/65 leading-relaxed">
            Start with local mock data, then connect Google Sheets API or Apps Script bridge to inspect live operational logs.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button onClick={onConnect}>Use mock data</Button>
            <button
              onClick={handleLinkSheet}
              className="rounded-full border border-espresso/20 px-5 py-3 text-sm font-medium text-espresso transition hover:bg-espresso/5 active:scale-[0.98]"
            >
              Link Google Sheet
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
