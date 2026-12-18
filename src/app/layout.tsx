import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { CompanionProvider } from "@/components/companion/CompanionProvider";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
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
      className={`${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[#FFF8F2] text-[#111827]">
        <div className="min-h-screen flex">
          <Suspense fallback={null}>
            <Sidebar />
          </Suspense>
          <div className="flex-1 w-full md:pl-[76px] pb-24 md:pb-8">
            <Suspense fallback={children}>
              <CompanionProvider>{children}</CompanionProvider>
            </Suspense>
          </div>
        </div>
      </body>
    </html>
  );
}
