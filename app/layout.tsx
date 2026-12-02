import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Isobar — Weather outlook",
  description: "Current conditions and hourly weather for any location.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
