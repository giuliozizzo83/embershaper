import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EmberShaper — Scheda D&D 5e",
  description: "Scheda personaggio e character builder per D&D 5e 2014.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: [
      {
        url: "/icons/app/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "EmberShaper",
    statusBarStyle: "black-translucent",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it">
      <body className="antialiased">{children}</body>
    </html>
  );
}
