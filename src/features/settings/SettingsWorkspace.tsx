import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

export function SettingsWorkspace() {
  const [spreadsheetId, setSpreadsheetId] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [cacheMode, setCacheMode] = useState(true);
  const [writeBackEnabled, setWriteBackEnabled] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setSpreadsheetId(localStorage.getItem("setting_spreadsheet_id") || "");
      setClientEmail(localStorage.getItem("setting_client_email") || "");
      setPrivateKey(localStorage.getItem("setting_private_key") || "");
      setCacheMode(localStorage.getItem("setting_cache_mode") !== "false");
      setWriteBackEnabled(localStorage.getItem("setting_write_back_enabled") === "true");
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem("setting_spreadsheet_id", spreadsheetId);
    localStorage.setItem("setting_client_email", clientEmail);
    localStorage.setItem("setting_private_key", privateKey);
    localStorage.setItem("setting_cache_mode", String(cacheMode));
    localStorage.setItem("setting_write_back_enabled", String(writeBackEnabled));
    alert("Settings saved successfully.");
  };

  return (
    <div className="mt-8 space-y-6">
      <Card>
        <h2 className="text-3xl font-semibold tracking-[-0.05em] text-espresso">Control Layer Settings</h2>
        <p className="mt-1 text-sm text-espresso/60 font-medium">Configure credentials, tab alias bindings, and connection endpoints.</p>

        <div className="mt-8 max-w-xl space-y-6">
          <div>
            <label htmlFor="spreadsheetId" className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Spreadsheet ID</label>
            <input
              id="spreadsheetId"
              type="text"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
            />
          </div>

          <div>
            <label htmlFor="clientEmail" className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Service Account Client Email</label>
            <input
              id="clientEmail"
              type="text"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
            />
          </div>

          <div>
            <label htmlFor="privateKey" className="block text-xs font-bold uppercase tracking-wider text-espresso/60">Service Account Private Key</label>
            <textarea
              id="privateKey"
              value={privateKey}
              onChange={(e) => setPrivateKey(e.target.value)}
              className="mt-2 w-full rounded-xl border border-espresso/15 p-3 text-sm focus:outline-none focus:border-espresso/45"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between border-t border-espresso/10 pt-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Local Cache Mode</h4>
              <p className="text-xs text-espresso/60 mt-0.5">Save spreadsheet states in IndexedDB to support offline operation.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={cacheMode ? "sage" : "neutral"}>{cacheMode ? "Enabled" : "Disabled"}</Badge>
              <Button onClick={() => setCacheMode(!cacheMode)} className="py-1.5 px-3 text-xs">Toggle</Button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-espresso/10 pt-4">
            <div>
              <h4 className="text-sm font-bold text-espresso">Google Sheets Write-back</h4>
              <p className="text-xs text-espresso/60 mt-0.5">Automatically push local status reviews back to the source Google Sheet columns.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge tone={writeBackEnabled ? "sage" : "neutral"}>{writeBackEnabled ? "Enabled" : "Disabled"}</Badge>
              <Button onClick={() => setWriteBackEnabled(!writeBackEnabled)} className="py-1.5 px-3 text-xs">Toggle</Button>
            </div>
          </div>

          <div className="pt-4">
            <Button onClick={handleSave}>Save Settings</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
