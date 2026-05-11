"use client";

import { SessionProvider } from "next-auth/react";
import { ThemeProvider } from "next-themes";
import { AudioPlayerProvider } from "@/context/AudioPlayerContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
        <AudioPlayerProvider>
          {children}
        </AudioPlayerProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
