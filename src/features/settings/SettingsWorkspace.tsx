import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function SettingsWorkspace() {
  const [cacheMode, setCacheMode] = useState(true);
  const [writeBackEnabled, setWriteBackEnabled] = useState(false);

  return (
    <div className="mt-8 space-y-6">
      <Card>
        <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">
          Control Layer Settings
        </h2>
        <p className="mt-1 text-sm text-espresso/60 font-medium">
          Configure parser thresholds, tab alias bindings, and connection endpoints.
        </p>

        <div className="mt-8 max-w-xl space-y-6">
          <div className="flex items-center justify-between border-b border-espresso/10 pb-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Local Cache Mode</h4>
              <p className="text-xs text-espresso/60 mt-0.5">
                Save spreadsheet states in IndexedDB to support offline operation.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={cacheMode ? "sage" : "neutral"}>
                {cacheMode ? "Enabled" : "Disabled"}
              </Badge>
              <Button
                onClick={() => setCacheMode(!cacheMode)}
                className="py-1.5 px-3 text-xs"
              >
                Toggle
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-espresso/10 pb-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Google Sheets Write-back</h4>
              <p className="text-xs text-espresso/60 mt-0.5">
                Automatically push local status reviews back to the source Google Sheet columns.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={writeBackEnabled ? "sage" : "neutral"}>
                {writeBackEnabled ? "Enabled" : "Disabled"}
              </Badge>
              <Button
                onClick={() => setWriteBackEnabled(!writeBackEnabled)}
                className="py-1.5 px-3 text-xs"
              >
                Toggle
              </Button>
            </div>
          </div>

          <div className="flex items-center justify-between pb-2">
            <div>
              <h4 className="text-sm font-bold text-espresso">Core Ops Fields</h4>
              <p className="text-xs text-espresso/60 mt-0.5">
                Logistics, programs, and assignments are read-only in PWA.
              </p>
            </div>
            <Badge tone="neutral">Read-only (MVP)</Badge>
          </div>
        </div>
      </Card>
    </div>
  );
}
