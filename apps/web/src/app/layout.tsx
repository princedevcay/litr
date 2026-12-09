import type { Metadata } from "next";
import "./globals.css";
import { LitrStoreProvider } from "@/components/LitrStoreProvider";
import { AppShell } from "@/components/AppShell";
import { SplashScreen } from "@/components/SplashScreen";

export const metadata: Metadata = {
  title: "Litr — Fuel Station Management",
  description:
    "Every drop counts. Every sale matters. Every loss must be accounted for. Multi-station fuel operations, pump monitoring, tank reconciliation, and loss prevention.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased">
        <SplashScreen />
        <LitrStoreProvider>
          <AppShell>{children}</AppShell>
        </LitrStoreProvider>
      </body>
    </html>
  );
}
