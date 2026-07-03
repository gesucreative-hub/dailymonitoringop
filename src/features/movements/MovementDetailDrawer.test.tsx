import React from "react";
import { fireEvent, render, screen, act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MovementDetailDrawer } from "./MovementDetailDrawer";
import { localRepository } from "@/lib/data/localRepository";

vi.mock("@/lib/data/localRepository", () => ({
  localRepository: {
    saveReview: vi.fn().mockResolvedValue(undefined),
    getReviews: vi.fn().mockResolvedValue([]),
    getReviewByMovementId: vi.fn().mockResolvedValue(undefined),
  },
}));

const mockMovement = {
  id: "movement-1",
  fileId: "BP-2941",
  sourceSpreadsheetId: "source-1",
  sourceTabId: "tab-1",
  sourceTabTitle: "30 Jun",
  sourceRowIndex: 2,
  sourceRowKey: "key-1",
  rowHash: "hash-1",
  changedSinceLastSync: false,
  normalizedOpsDate: "2026-06-30",
  numericPax: 4,
  parserConfidence: 1,
  parserWarnings: [],
  createdAt: "",
  updatedAt: "",
  guestName: "Surya",
  pax: "4",
  adult: "4",
  child: "0",
  program: "Ubud Tour",
  pickupTime: "09:00",
  standbyTime: "08:30",
  pickupLocation: "Alila Ubud",
  dropoffLocation: "Airport",
  guideName: "Made",
  guidePhone: "12345",
  transportVendor: "Vendor A",
  driverOrVehicle: "DK-1234-AB",
  remark: "VIP Guest",
  standbyLocation: "Lobby",
  sourceOpsDateRaw: "30 Jun",
  agent: "Agent A",
  arrivalBy: "SQ-123",
};

describe("MovementDetailDrawer Actions", () => {
  it("allows selecting status and triggers saveReview", async () => {
    const handleClose = vi.fn();
    
    await act(async () => {
      render(<MovementDetailDrawer movement={mockMovement} open={true} onClose={handleClose} />);
    });
    
    const watchButton = screen.getByRole("button", { name: "WATCH" });
    
    await act(async () => {
      fireEvent.click(watchButton);
    });
    
    expect(localRepository.saveReview).toHaveBeenCalled();
  });
});
