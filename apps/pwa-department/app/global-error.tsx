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
    console.error("[tick8s-ops-global]", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-dvh items-center justify-center bg-[#f5f6f5] px-4 text-[#0f172a] antialiased">
        <div className="w-full max-w-md rounded-2xl border border-[#d6ded8] bg-white p-6 text-center shadow-sm">
          <h1 className="text-xl font-bold">Could not load this screen</h1>
          <p className="mt-2 text-sm text-[#475569]">
            Please reload to get back to your team workspace. Offline updates remain saved locally.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button
              type="button"
              onClick={reset}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#007a55] px-4 py-2 text-sm font-semibold text-white"
            >
              Reload Page
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
