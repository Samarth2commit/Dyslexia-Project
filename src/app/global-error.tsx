"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error boundary caught:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-[100dvh] bg-[#EFE4D4] text-[#231F1B] flex items-center justify-center px-4 py-12 font-sans">
        <div className="w-full max-w-lg rounded-[28px] bg-[#F8F1E5] border border-[#DCC9B0] p-8 sm:p-10 text-center space-y-5 shadow-sm">
          <h1 className="text-2xl font-extrabold text-[#231F1B]">
            Something went wrong
          </h1>
          <p className="text-sm text-[#4E473F] leading-relaxed">
            We hit an unexpected pause. Your saved study progress is safe.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#C84B24] px-6 py-2.5 text-sm font-bold text-white"
            >
              Try Again
            </button>
            <a
              href="/"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EFE4D4] border border-[#DCC9B0] px-6 py-2.5 text-sm font-bold text-[#231F1B]"
            >
              Back to Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
