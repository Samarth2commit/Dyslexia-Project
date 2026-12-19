"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error boundary caught:", error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center justify-center px-4 py-12">
      <div className="w-full rounded-[28px] bg-[#F8F1E5] border border-[#DCC9B0] p-8 sm:p-10 text-center space-y-5 shadow-sm">
        <span className="inline-block rounded-full bg-[#FEF2F2] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#9E3B1B]">
          Quick Pause
        </span>
        <h1 className="text-2xl font-extrabold text-[#231F1B]">
          Something went wrong
        </h1>
        <p className="text-sm text-[#4E473F] leading-relaxed max-w-[45ch] mx-auto">
          Your progress is safe. Try reloading this section or head back to your Home Dashboard.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#C84B24] hover:bg-[#B03E1B] px-6 py-2.5 text-sm font-bold text-white transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EFE4D4] hover:bg-[#E7D8C3] border border-[#DCC9B0] px-6 py-2.5 text-sm font-bold text-[#231F1B] transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
