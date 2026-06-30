import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tour Ops Control Layer",
  description: "Daily tour operations briefing cockpit",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
