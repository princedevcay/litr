import type { Metadata } from "next";
import "./globals.css";
import { LitrStoreProvider } from "@/components/LitrStoreProvider";
import { AppShell } from "@/components/AppShell";
import { SplashScreen } from "@/components/SplashScreen";

export const metadata: Metadata = {
  metadataBase: new URL("https://litr-one.vercel.app"),
  title: "Litr — Fuel Station Management",
  description:
    "Every drop counts. Every sale matters. Every loss must be accounted for. Multi-station fuel operations, pump monitoring, tank reconciliation, and loss prevention.",
  openGraph: {
    title: "Litr — Fuel Station Management",
    description:
      "Every drop counts. Every sale matters. Every loss must be accounted for. Multi-station fuel operations, pump monitoring, tank reconciliation & loss prevention.",
    url: "https://litr-one.vercel.app",
    siteName: "Litr",
    type: "website",
    images: [
      {
        url: "/images/og-share.jpg",
        width: 1024,
        height: 576,
        alt: "Litr — Fuel Station Management",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Litr — Fuel Station Management",
    description:
      "Every drop counts. Every sale matters. Every loss must be accounted for.",
    images: ["/images/og-share.jpg"],
  },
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
