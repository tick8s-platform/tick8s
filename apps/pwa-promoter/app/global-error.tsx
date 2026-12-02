"use client";

import { useEffect } from "react";

export default function PromoterGlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[tick8s-promoter-global]", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#f5f6f5] px-4 text-[#0f172a] antialiased">
        <div className="w-full max-w-md rounded-2xl border border-[#d6ded8] bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold">Could not load Promoter Hub</h1>
          <p className="mt-2 text-sm text-[#475569]">
            Please reload to return to your sales desk.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 min-h-[44px] cursor-pointer rounded-xl bg-[#007a55] px-4 py-2 text-sm font-semibold text-white"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}
