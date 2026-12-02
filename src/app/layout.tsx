import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Scripta — Idea to Production Plan",
  description: "Turn raw ideas into ready-to-shoot production plans in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar">
      <body className="bg-neutral-950 text-neutral-100 antialiased">
        {children}
      </body>
    </html>
  );
}
