"use client";

import { useEffect, useState } from "react";

/* Slim offline strip: shown only while the device reports no network.
 * Mutations fail honestly with their own messages; this banner just explains
 * why, so a dead connection is never mistaken for a server bug. */
export default function ConnectivityBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-[12px] font-bold text-amber-800"
    >
      You’re offline — changes won’t save until you reconnect.
    </div>
  );
}
