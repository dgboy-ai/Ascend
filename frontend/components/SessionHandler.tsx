"use client";

import { useEffect } from "react";
import { setUnauthorizedHandler } from "@/lib/api";
import { stashReturnTo } from "@/lib/unsaved";

/* Registers the central 401 handler once: remember where the user was and
 * send them to login with an "expired" note. Unsaved-work stashes written by
 * pages before the redirect survive in localStorage and are restored by the
 * owning page after sign-in. */
export default function SessionHandler() {
  useEffect(() => {
    let redirecting = false;
    setUnauthorizedHandler(() => {
      if (redirecting) return;
      redirecting = true;
      const path = window.location.pathname + window.location.search;
      stashReturnTo(path);
      window.location.href = `/login?expired=1&next=${encodeURIComponent(path)}`;
    });
    return () => setUnauthorizedHandler(null);
  }, []);
  return null;
}
