import type { Metadata, Viewport } from "next";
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
import { NetworkStatusBanner } from "@/components/layout/NetworkStatusBanner";
import { DemoProvider } from "@/context/DemoContext";
import { DemoTourOverlay } from "@/components/DemoTourOverlay";
import { AutoDemoProvider } from "@/context/AutoDemoContext";
import { AutoDemoOverlay } from "@/components/AutoDemoOverlay";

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
  title: {
    default: "Balbharati SSC | 10th Standard E-Learning Platform",
    template: "%s | Balbharati SSC",
  },
  description:
    "Calm, dyslexia-friendly e-learning dashboard and study space tailored for 10th Standard Maharashtra State Board (SSC / Balbharati) students.",
  openGraph: {
    title: "Balbharati SSC | Dyslexia-Friendly 10th Standard Learning Platform",
    description:
      "Adaptive notes, Sparky AI textbook companion, one-shot lectures, Board PYQs, and calm study tools for 10th SSC students.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#E8EFEA",
};

const THEME_INIT_SCRIPT = `
(function(){try{
  var t = localStorage.getItem("ssc_theme");
  var mapped = (t==="paper"||t==="sage"||t==="mist"||t==="midnight") ? t : (t==="dark" ? "midnight" : "sage");
  document.documentElement.setAttribute("data-theme", mapped);
  var d = localStorage.getItem("ssc_dyslexia_mode");
  if(d==="off"||d==="on") document.documentElement.setAttribute("data-dyslexia", d);
  var f = localStorage.getItem("ssc_dyslexia_font");
  if(f==="lexend"||f==="atkinson") document.documentElement.setAttribute("data-dyslexia-font", f);
}catch(e){}})();
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="sage"
      data-dyslexia="on"
      data-dyslexia-font="lexend"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${lexend.variable} ${atkinson.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[#C84B24] focus:px-4 focus:py-2.5 focus:text-xs focus:font-extrabold focus:text-white focus:shadow-lg"
        >
          Skip to main content
        </a>
        <NetworkStatusBanner />
        <ThemeAndAccessibilityProvider>
          <Suspense fallback={children}>
            <AutoDemoProvider>
              <DemoProvider>
                <AppShell>
                  <div id="main-content" tabIndex={-1} className="outline-none">
                    <CompanionProvider>{children}</CompanionProvider>
                  </div>
                </AppShell>
                <DemoTourOverlay />
                <AutoDemoOverlay />
              </DemoProvider>
            </AutoDemoProvider>
          </Suspense>
        </ThemeAndAccessibilityProvider>
      </body>
    </html>
  );
}
