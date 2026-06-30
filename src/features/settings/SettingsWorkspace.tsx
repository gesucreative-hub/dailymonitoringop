import React, { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function SettingsWorkspace() {
  const [cacheMode, setCacheMode] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("setting_cache_mode");
      return saved !== null ? saved === "true" : true;
    }
    return true;
  });

  const [writeBackEnabled, setWriteBackEnabled] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("setting_write_back_enabled");
      return saved !== null ? saved === "true" : false;
    }
    return false;
  });

  const handleToggleCache = () => {
    const newVal = !cacheMode;
    setCacheMode(newVal);
    if (typeof window !== "undefined") {
      localStorage.setItem("setting_cache_mode", String(newVal));
    }
  };

  const handleToggleWriteBack = () => {
    const newVal = !writeBackEnabled;
    setWriteBackEnabled(newVal);
    if (typeof window !== "undefined") {
      localStorage.setItem("setting_write_back_enabled", String(newVal));
    }
  };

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
                onClick={handleToggleCache}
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
                onClick={handleToggleWriteBack}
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
