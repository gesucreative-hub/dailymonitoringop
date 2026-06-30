import React from "react";
export function Drawer({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-espresso/20 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-md bg-[#fffaf1] p-6 shadow-briefing" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}
