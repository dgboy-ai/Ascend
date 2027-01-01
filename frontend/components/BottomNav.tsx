"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const svgProps = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  viewBox: "0 0 24 24",
};

function CalendarIcon() {
  return (
    <svg {...svgProps} className="h-[22px] w-[22px]">
      <path d="M8 2v4M16 2v4" />
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}
function LayersIcon() {
  return (
    <svg {...svgProps} className="h-[22px] w-[22px]">
      <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
      <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
      <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
    </svg>
  );
}
function ChartIcon() {
  return (
    <svg {...svgProps} className="h-[22px] w-[22px]">
      <path d="M3 3v16a2 2 0 0 0 2 2h16" />
      <path d="M7 15v-4M12 15V8M17 15v-7" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg {...svgProps} className="h-[22px] w-[22px]">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

type NavItem = {
  label: "Today" | "Campaigns" | "Monitor" | "Journal";
  href?: string;
  icon: React.ReactNode;
};

const ITEMS: NavItem[] = [
  { label: "Today", href: "/", icon: <CalendarIcon /> },
  { label: "Campaigns", href: "/campaigns", icon: <LayersIcon /> },
  { label: "Monitor", href: "/monitor", icon: <ChartIcon /> },
  { label: "Journal", href: "/journal", icon: <BookIcon /> },
];

export default function BottomNav({
  active,
}: {
  /** Explicit active tab; omit to derive it from the current pathname. */
  active?: "Today" | "Campaigns" | "Monitor" | "Journal" | null;
}) {
  const pathname = usePathname();
  const derived =
    ITEMS.find(
      (i) => i.href && (pathname === i.href || (i.href !== "/" && pathname.startsWith(`${i.href}/`)))
    )?.label ?? null;
  const effectiveActive = active !== undefined ? active : derived;
  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t-2 border-slate-200 bg-white pb-[max(env(safe-area-inset-bottom),8px)] shadow-[0_-4px_14px_rgba(15,23,42,0.06)]">
      <div className="grid grid-cols-4 divide-x divide-slate-100">
        {ITEMS.map((item) => {
          const isActive = item.label === effectiveActive;
          const content = (
            <>
              <span
                className={`grid h-8 place-items-center rounded-full px-3.5 ${
                  isActive
                    ? "bg-[#e8f0fe] text-[#2456e6] ring-1 ring-[#c7dbff]"
                    : "text-slate-500"
                }`}
              >
                {item.icon}
              </span>
              {item.label}
            </>
          );
          const classes = `flex flex-col items-center gap-1 py-2.5 text-[11.5px] font-bold leading-[1.3] ${
            isActive ? "text-[#2456e6]" : "text-slate-600"
          }`;
          return item.href ? (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={classes}
            >
              {content}
            </Link>
          ) : (
            <button
              key={item.label}
              type="button"
              aria-current={isActive ? "page" : undefined}
              className={classes}
            >
              {content}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
