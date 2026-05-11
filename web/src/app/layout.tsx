import type { Metadata } from "next";
import { Playfair_Display, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { DesktopTitleBar } from "@/components/layout/DesktopTitleBar";
import { SpotifyPlayer } from "@/components/media/SpotifyPlayer";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
});

const dmsans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dmsans",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  title: "Soniplex | Your world. Your cinema.",
  description: "Experience your media library like never before.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${dmsans.variable} ${playfair.variable} ${jetbrains.variable} font-sans bg-soniplex-bg text-soniplex-text-primary antialiased flex flex-col h-screen overflow-hidden`}
      >
        <Providers>
          <DesktopTitleBar />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
          <SpotifyPlayer />
        </Providers>
      </body>
    </html>
  );
}
