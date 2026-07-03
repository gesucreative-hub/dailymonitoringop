import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, beforeEach, vi } from "vitest";
import { SettingsWorkspace } from "./SettingsWorkspace";

describe("SettingsWorkspace", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.spyOn(window, "alert").mockImplementation(() => {});
  });

  it("renders configuration sliders and badges", () => {
    render(<SettingsWorkspace />);
    expect(screen.getByText("Control Layer Settings")).toBeInTheDocument();
  });

  it("renders spreadsheet credential inputs", () => {
    render(<SettingsWorkspace />);
    expect(screen.getByLabelText(/Spreadsheet ID/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Account Client Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Account Private Key/i)).toBeInTheDocument();
  });

  it("loads settings from localStorage", () => {
    localStorage.setItem("setting_spreadsheet_id", "test-spreadsheet-id");
    localStorage.setItem("setting_client_email", "test-email@example.com");
    localStorage.setItem("setting_private_key", "test-key");
    localStorage.setItem("setting_cache_mode", "false");
    localStorage.setItem("setting_write_back_enabled", "true");

    render(<SettingsWorkspace />);

    expect(screen.getByLabelText(/Spreadsheet ID/i)).toHaveValue("test-spreadsheet-id");
    expect(screen.getByLabelText(/Service Account Client Email/i)).toHaveValue("test-email@example.com");
    expect(screen.getByLabelText(/Service Account Private Key/i)).toHaveValue("test-key");
  });

  it("saves settings to localStorage on Save Settings click", () => {
    render(<SettingsWorkspace />);

    const spreadsheetIdInput = screen.getByLabelText(/Spreadsheet ID/i);
    const clientEmailInput = screen.getByLabelText(/Service Account Client Email/i);
    const privateKeyInput = screen.getByLabelText(/Service Account Private Key/i);

    fireEvent.change(spreadsheetIdInput, { target: { value: "new-spreadsheet-id" } });
    fireEvent.change(clientEmailInput, { target: { value: "new-email@example.com" } });
    fireEvent.change(privateKeyInput, { target: { value: "new-key" } });

    const saveButton = screen.getByRole("button", { name: /Save Settings/i });
    fireEvent.click(saveButton);

    expect(localStorage.getItem("setting_spreadsheet_id")).toBe("new-spreadsheet-id");
    expect(localStorage.getItem("setting_client_email")).toBe("new-email@example.com");
    expect(localStorage.getItem("setting_private_key")).toBe("new-key");
    expect(window.alert).toHaveBeenCalledWith("Settings saved successfully.");
  });
});
