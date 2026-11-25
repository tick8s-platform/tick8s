"use client";

import { useEffect } from "react";

export function PwaRegistration() {
  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      // Only unregister service workers during local `next dev` HMR sessions so production preview testing preserves offline mode
      const isDevMode = process.env.NODE_ENV !== "production";

      if (isDevMode) {
        navigator.serviceWorker.getRegistrations().then((registrations) => {
          for (const reg of registrations) {
            void reg.unregister();
          }
        });
        if ("caches" in window) {
          caches.keys().then((names) => {
            for (const name of names) {
              void caches.delete(name);
            }
          });
        }
      } else {
        void navigator.serviceWorker.register("/sw.js");
      }
    }
  }, []);
  return null;
}
