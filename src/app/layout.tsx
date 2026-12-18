import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Plus_Jakarta_Sans,
  Lexend,
  Atkinson_Hyperlegible,
} from "next/font/google";
import "./globals.css";
import { CompanionProvider } from "@/components/companion/CompanionProvider";
import { ThemeAndAccessibilityProvider } from "@/components/providers/ThemeAndAccessibilityProvider";
import { AppShell } from "@/components/layout/AppShell";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const lexend = Lexend({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-lexend",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Balbharati SSC | 10th Standard E-Learning Platform",
  description:
    "Calm, dyslexia-friendly e-learning dashboard and study space tailored for 10th Standard Maharashtra State Board (SSC / Balbharati) students.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="warm"
      data-dyslexia="on"
      data-dyslexia-font="lexend"
      data-scroll-behavior="smooth"
      className={`${plusJakartaSans.variable} ${lexend.variable} ${atkinson.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeAndAccessibilityProvider>
          <Suspense fallback={children}>
            <AppShell>
              <CompanionProvider>{children}</CompanionProvider>
            </AppShell>
          </Suspense>
        </ThemeAndAccessibilityProvider>
      </body>
    </html>
  );
}
