"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { getBootstrap, getMetricsOverview, getNotifications, logout } from "@/lib/api";

/*
 * Unified app bar + left sidebar drawer (design: IMG-SID-01).
 * Open: hamburger or left-edge swipe right (drag follows finger;
 * release at >=40% of panel width opens, otherwise snaps closed).
 * Close: swipe left, backdrop tap, X, Escape, or browser Back.
 * Underlying page state/scroll is preserved (drawer overlays only).
 */

const svgProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

const MenuIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
);
const BellIcon = () => (
  <svg {...svgProps} className="h-[22px] w-[22px]"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
);
const XIcon = () => (
  <svg {...svgProps} className="h-5 w-5"><path d="M18 6 6 18M6 6l12 12" /></svg>
);
const UserIcon = () => (
  <svg {...svgProps} className="h-[20px] w-[20px]"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
);
const MapIcon = () => (
  <svg {...svgProps} className="h-[20px] w-[20px]"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
);
const SlidersIcon = () => (
  <svg {...svgProps} className="h-[20px] w-[20px]"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" /></svg>
);
const LogoutIcon = () => (
  <svg {...svgProps} className="h-[20px] w-[20px]"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></svg>
);
const ChevronIcon = () => (
  <svg {...svgProps} className="h-[18px] w-[18px]"><path d="m9 18 6-6-6-6" /></svg>
);

const MENU = [
  { label: "Profile", desc: "Personal, academic and career details", href: "/profile", icon: <UserIcon /> },
  { label: "Master Roadmap", desc: "Project Ascend: Dec 2026 – May 2028", href: "/project-ascend", icon: <MapIcon /> },
  { label: "Notifications", desc: "Reminders and important updates", href: "/notifications", icon: <BellIcon /> },
  { label: "Settings", desc: "Routine, modes, rules and preferences", href: "/settings", icon: <SlidersIcon /> },
] as const;

function panelWidth() {
  return Math.min(360, Math.round(window.innerWidth * 0.82));
}

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [width, setWidth] = useState(360);
  const openRef = useRef(false);
  const dragStartXRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const dragXRef = useRef(0);
  const dragActiveRef = useRef(false);
  const panelRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);

  // Drag styling is imperative (direct DOM styles via refs) so pointermove
  // events don't re-render the whole header on every frame — that per-move
  // React render was the phone slide lag. State flips once at drag start.
  function applyDragStyles(distance: number) {
    // Transform-only on the promoted panel layer. Deliberately NO backdrop
    // opacity or transition writes per move: animating a fullscreen
    // translucent layer's opacity every frame is a classic Android jank
    // source. The backdrop stays at constant opacity for the whole drag.
    dragXRef.current = distance;
    const w = panelWidth();
    const panel = panelRef.current;
    if (panel) {
      panel.style.transform = `translateX(${-w + distance}px)`;
    }
  }

  function clearDragStyles() {
    dragActiveRef.current = false;
    dragXRef.current = 0;
    const panel = panelRef.current;
    if (panel) {
      panel.style.transition = "";
      panel.style.transform = "";
      panel.style.willChange = "";
    }
    const backdrop = backdropRef.current;
    if (backdrop) {
      backdrop.style.transition = "";
      backdrop.style.opacity = "";
    }
  }

  function beginDrag() {
    if (!dragActiveRef.current) {
      dragActiveRef.current = true;
      setDragging(true);
      const panel = panelRef.current;
      if (panel) {
        panel.style.transition = "none";
        panel.style.willChange = "transform";
      }
    }
  }
  const [unreadCount, setUnreadCount] = useState(0);
  const [profileName, setProfileName] = useState("Divyansh Gupta");
  const [streakCount, setStreakCount] = useState<number | null>(null);
  const [headerStale, setHeaderStale] = useState(false);

  // Header data from the backend: bootstrap carries profile name, season
  // progress inputs, and records the VISIT-01 first foreground visit.
  async function loadHeaderData() {
    let failed = false;
    try {
      const boot = await getBootstrap();
      if (boot.user.display_name?.trim()) setProfileName(boot.user.display_name.trim());
    } catch {
      /* keep last known header state, but mark it stale below */
      failed = true;
    }
    try {
      const notes = await getNotifications(1);
      setUnreadCount(notes.unread_count > 99 ? 99 : notes.unread_count);
    } catch {
      failed = true;
    }
    try {
      const metrics = await getMetricsOverview();
      setStreakCount(metrics.commitment_streak?.current ?? 0);
    } catch {
      /* keep last known streak; chip simply stays as-is */
    }
    setHeaderStale(failed);
  }

  async function handleSignOut() {
    try {
      await logout();
    } catch {
      /* session may already be gone; still leave the app */
    }
    router.replace("/login");
  }

  useEffect(() => {
    void loadHeaderData();
    const onFocus = () => void loadHeaderData();
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  function openSidebar() {
    void loadHeaderData();
    clearDragStyles();
    setOpen(true);
    try {
      if (!window.history.state?.ascendSidebar) {
        window.history.pushState({ ascendSidebar: true }, "");
      }
    } catch {
      /* history unavailable — drawer still works */
    }
  }

  function closeSidebarDirect() {
    clearDragStyles();
    setOpen(false);
    setDragging(false);
    dragXRef.current = 0;
    dragMovedRef.current = false;
    openRef.current = false;
  }

  function requestClose() {
    try {
      if (window.history.state?.ascendSidebar) {
        router.back();
        return;
      }
    } catch {
      /* fall through */
    }
    closeSidebarDirect();
  }

  // Browser/device Back closes the drawer instead of leaving the page.
  useEffect(() => {
    const onPopState = () => {
      if (openRef.current) closeSidebarDirect();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openRef.current) requestClose();
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll lock while the drawer is open/dragging.
  useEffect(() => {
    if (!open && !dragging) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, dragging]);

  // Swipe-right to open (finger-following): starts at the left edge (generous
  // 56px zone) or anywhere with a clear rightward flick. Opens on release when
  // the drag passes a modest threshold or ends with flick velocity; a browser
  // gesture-cancel past the threshold also counts as an open.
  useEffect(() => {
    let startX: number | null = null;
    let startY: number | null = null;
    let pointerId: number | null = null;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    const EDGE_ZONE = 56;
    const onDown = (e: PointerEvent) => {
      if (openRef.current) return;
      if (e.pointerType === "mouse" && e.clientX > EDGE_ZONE) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastT = e.timeStamp;
      velocity = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (startX === null || startY === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = Math.abs(e.clientY - startY);
      const dt = e.timeStamp - lastT;
      if (dt > 0) velocity = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastT = e.timeStamp;
      const fromEdge = startX <= EDGE_ZONE;
      const horizontal = fromEdge ? dx > 12 && dx > dy : dx > 40 && dx > dy * 1.5;
      if (horizontal) {
        beginDrag();
        applyDragStyles(Math.max(0, Math.min(panelWidth(), dx)));
      }
    };
    const finish = (e: PointerEvent, cancelled: boolean) => {
      if (startX === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const fromEdge = startX <= EDGE_ZONE;
      clearDragStyles();
      setDragging(false);
      const flick = dx >= 40 && velocity > 0.45;
      const open =
        dx >= panelWidth() * 0.4 ||
        (fromEdge && dx >= 64) ||
        (!fromEdge && dx >= 60) ||
        flick ||
        (cancelled && dx >= 120);
      if (open) {
        openSidebar();
      }
      startX = null;
      startY = null;
      pointerId = null;
    };
    const onUp = (e: PointerEvent) => finish(e, false);
    const onCancel = (e: PointerEvent) => finish(e, true);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const updateWidth = () => setWidth(panelWidth());
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const visible = open || dragging;

  return (
    <>
      <header className="relative flex items-center justify-between bg-gradient-to-r from-white via-[#f5f9ff] to-white px-5 pb-3 pt-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={openSidebar}
            className="grid h-10 w-10 place-items-center rounded-full border-2 border-slate-200 bg-white text-[#12275a] shadow-sm active:bg-slate-50"
          >
            <MenuIcon />
          </button>
          <span className="flex items-center gap-2">
            <svg viewBox="0 0 24 24" className="h-[25px] w-[25px] drop-shadow-[0_0_8px_rgba(79,70,229,0.55)]" aria-hidden>
              <defs>
                <linearGradient id="headerMountainGrad" x1="3" y1="19.5" x2="21" y2="7" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2f6fed" />
                  <stop offset="55%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#7c4dff" />
                </linearGradient>
              </defs>
              <path fill="url(#headerMountainGrad)" d="M3 19.5 9.5 7l3.2 5.2L14.8 9l6.2 10.5H3Z" />
            </svg>
            <span className="relative inline-block pb-1">
              <span className="bg-gradient-to-r from-[#0f172a] via-[#1e40af] to-[#6d28d9] bg-clip-text font-display text-[23px] font-extrabold leading-none tracking-[-0.025em] text-transparent">
                Ascend
              </span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#2f6fed] via-[#7c4dff] to-[#38bdf8] shadow-[0_0_8px_rgba(79,70,229,0.55)]" />
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          {streakCount !== null ? (
            <Link
              href="/monitor"
              aria-label={`Commitment streak ${streakCount} day${streakCount === 1 ? "" : "s"}. Open Monitor`}
              title="Commitment streak"
              className="inline-flex h-10 items-center gap-1 rounded-full border-2 border-orange-200 bg-orange-50 px-2.5 font-display text-[13px] font-extrabold tabular-nums text-orange-600 shadow-sm active:bg-orange-100"
            >
              <span aria-hidden>🔥</span>
              {streakCount}
            </Link>
          ) : null}
          <Link
            href="/notifications"
            aria-label={
              (unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications") +
              (headerStale ? ". Header info may be stale, refresh failed" : "")
            }
            className="relative grid h-10 w-10 place-items-center rounded-full border-2 border-slate-200 bg-white text-[#12275a] shadow-sm active:bg-slate-50"
          >
            <BellIcon />
            {unreadCount > 0 ? (
              <span aria-hidden className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 font-display text-[10px] font-extrabold tabular-nums text-white ring-2 ring-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            ) : null}
            {headerStale ? (
              <span
                aria-hidden
                title="Header info may be stale (refresh failed)"
                className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-amber-500 ring-2 ring-white"
              />
            ) : null}
          </Link>
        </div>
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#2f6fed] via-[#7c4dff] to-[#38bdf8] shadow-[0_2px_12px_rgba(79,70,229,0.45)]" />
      </header>

      {/* Sidebar drawer */}
      <div
        className={`fixed inset-0 z-[70] ${visible ? "" : "pointer-events-none"}`}
        aria-hidden={!visible}
      >
        <div
          ref={backdropRef}
          className={`absolute inset-0 bg-[#0f172a]/30 ${visible ? "opacity-100" : "opacity-0"}`}
          style={{
            transition: dragging ? "none" : "opacity 280ms cubic-bezier(0.22,1,0.36,1)",
          }}
          onClick={requestClose}
        />
        <aside
          ref={panelRef}
          aria-label="Sidebar"
          inert={!visible}
          className={`absolute inset-y-0 left-0 flex flex-col overflow-y-auto [touch-action:pan-y] will-change-transform rounded-r-[24px] border-r-2 border-slate-200 bg-white shadow-xl ${open && !dragging ? "translate-x-0" : dragging ? "" : "-translate-x-full"}`}
          style={{
            width,
            transition: dragging ? "none" : "transform 280ms cubic-bezier(0.22,1,0.36,1)",
          }}
          onTouchStart={(e) => {
            dragStartXRef.current = e.changedTouches[0].clientX;
            dragMovedRef.current = false;
          }}
          onTouchMove={(e) => {
            const startX = dragStartXRef.current;
            if (startX === null) return;
            const dx = e.changedTouches[0].clientX - startX;
            if (dx < -8) {
              dragMovedRef.current = true;
              beginDrag();
              const next = Math.max(0, Math.min(panelWidth(), panelWidth() + dx));
              applyDragStyles(next);
            }
          }}
          onTouchEnd={() => {
            const moved = dragMovedRef.current;
            dragStartXRef.current = null;
            dragMovedRef.current = false;
            const distance = dragXRef.current;
            clearDragStyles();
            setDragging(false);
            if (!moved) return; // plain tap — let the click through
            if (distance < panelWidth() * 0.6) {
              closeSidebarDirect();
            }
          }}
        >
          <div className="flex items-center justify-between px-5 pt-4">
            <span className="bg-gradient-to-r from-[#12275a] to-[#2456e6] bg-clip-text font-display text-[22px] font-extrabold tracking-[-0.02em] text-transparent">
              Ascend
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={requestClose}
              className="grid h-10 w-10 place-items-center rounded-full border-2 border-slate-200 bg-white text-slate-600 shadow-sm active:bg-slate-50"
            >
              <XIcon />
            </button>
          </div>

          <div className="mx-4 mt-4 rounded-[20px] bg-gradient-to-r from-blue-400 via-indigo-400 to-violet-400 p-[1.5px] shadow-[0_8px_24px_rgba(36,86,230,0.16)]">
            <Link
              href="/profile"
              onClick={closeSidebarDirect}
              className="flex items-center gap-3.5 rounded-[18.5px] bg-white p-4 active:bg-slate-50"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#2f6fed] to-[#7c4dff] font-display text-[16px] font-extrabold text-white shadow-[0_6px_16px_rgba(36,86,230,0.40)]" aria-hidden>
                {profileName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "•"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-[16px] font-extrabold leading-[1.3] text-[#102243]">
                  {profileName}
                </span>
                <span className="block text-[12px] font-medium leading-[1.35] text-slate-500">
                  {headerStale ? "Header info may be stale — refresh failed." : "Personal, academic and career details."}
                </span>
                <span className="mt-2 inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-orange-200 bg-gradient-to-r from-orange-50 to-rose-50 px-2.5 py-[3px] font-display text-[10.5px] font-extrabold text-orange-700 shadow-xs">
                  🔥 Goal: Revenge · TryHard
                </span>
              </span>
            </Link>
          </div>

          <nav className="mt-5 space-y-2 px-4 pb-3" aria-label="Sidebar navigation">
            {MENU.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeSidebarDirect}
                  aria-current={isActive ? "page" : undefined}
                  className={`flex min-h-[58px] items-center gap-3.5 rounded-[16px] border px-3.5 py-2.5 transition-all ${
                    isActive
                      ? "border-[#9ec0ff] bg-[#eef4ff] shadow-[0_4px_14px_rgba(36,86,230,0.14)]"
                      : "border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(15,23,42,0.04)] active:scale-[0.99] active:bg-slate-50"
                  }`}
                >
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border-2 ${isActive ? "border-[#b9d2ff] bg-white text-[#2456e6]" : "border-slate-200 bg-[#f8fafc] text-slate-600"}`} aria-hidden>
                    {item.icon}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block font-display text-[15px] font-extrabold leading-[1.3] ${isActive ? "text-[#2456e6]" : "text-[#102243]"}`}>
                      {item.label}
                    </span>
                    <span className="block text-[12px] font-medium leading-[1.35] text-slate-500">{item.desc}</span>
                  </span>
                  {item.label === "Notifications" && unreadCount > 0 ? (
                    <span aria-label={`${unreadCount} unread notifications`} className="grid h-5 min-w-5 shrink-0 place-items-center rounded-full bg-red-500 px-1.5 font-display text-[10px] font-extrabold tabular-nums text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                  <span className="shrink-0 text-slate-400" aria-hidden><ChevronIcon /></span>
                </Link>
              );
            })}
          </nav>

          <div className="px-4 pb-2">
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="flex min-h-[56px] w-full items-center gap-3.5 rounded-[16px] border border-red-200/90 bg-[#fffafa] px-3.5 py-2.5 text-left shadow-[0_2px_8px_rgba(239,68,68,0.06)] active:scale-[0.99] active:bg-red-50"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border-2 border-red-200 bg-[#fff5f5] text-red-600" aria-hidden>
                <LogoutIcon />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-[15px] font-extrabold leading-[1.3] text-red-600">
                  Sign out
                </span>
                <span className="block text-[12px] font-medium leading-[1.35] text-slate-500">
                  End this session
                </span>
              </span>
            </button>
          </div>

          <div className="mt-auto px-4 pb-6 pt-4">
            <div className="rounded-[18px] bg-gradient-to-br from-[#0f1e3d] via-[#172554] to-[#1e3a8a] p-4 text-white shadow-[0_10px_24px_rgba(15,30,61,0.22)]">
              <div className="flex items-center justify-between">
                <p className="font-display text-[11px] font-extrabold uppercase tracking-[0.12em] text-blue-200">
                  Project Ascend
                </p>
                <span className="rounded-full bg-white/15 px-2 py-0.5 font-mono text-[10px] font-bold text-blue-100">
                  V1.0
                </span>
              </div>
              <p style={{ fontFamily: "var(--font-mono-task), monospace" }} className="mt-1.5 text-[12.5px] font-bold tabular-nums text-white">
                Dec 2026 – May 2028
              </p>
              <p className="mt-1.5 font-serif text-[13px] italic leading-[1.45] text-blue-100/90">
                “One punch. A thousand times.”
              </p>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
