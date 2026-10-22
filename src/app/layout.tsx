import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Builder Ledger | Clash of Clans",
  description: "Track builder availability and upgrade timers across your Clash of Clans villages.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
