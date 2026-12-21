"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { count } from "@/lib/admin/shared";
import { AdminIcon, type AdminIconName } from "./AdminIcon";

const ITEMS: { label: string; href: string; icon: AdminIconName; owner?: boolean }[] = [
  { label: "Overview", href: "/admin", icon: "overview" },
  { label: "Analytics", href: "/admin/analytics", icon: "chart" },
  { label: "Sign-ups", href: "/admin/signups", icon: "people" },
  { label: "Activity", href: "/admin/activity", icon: "activity" },
  { label: "Team", href: "/admin/team", icon: "team", owner: true },
  { label: "Account", href: "/admin/account", icon: "account" },
];

/** A side menu on a computer, a tab bar along the bottom on a phone. */
export function AdminNav({ owner, fresh }: { owner: boolean; fresh: number }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Admin"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:static lg:mt-10 lg:border-0 lg:pb-0"
    >
      <ul className="flex lg:flex-col lg:gap-1">
        {ITEMS.filter((i) => owner || !i.owner).map((item) => {
          const on = item.href === "/admin" ? path === item.href : path.startsWith(item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center gap-1 px-1 py-2.5 text-[11px] font-medium transition-colors lg:flex-row lg:gap-3 lg:rounded-xl lg:px-3 lg:text-[15px] ${
                  on ? "text-cobalt lg:bg-ice" : "text-muted hover:text-fg lg:hover:bg-mist"
                }`}
              >
                <AdminIcon name={item.icon} className="size-5" />
                {item.label}
                {item.href === "/admin/signups" && fresh > 0 && (
                  <span className="ml-auto hidden rounded-full bg-cobalt px-2 py-0.5 text-xs text-white tabular-nums lg:block">
                    {count(fresh)}
                    <span className="sr-only"> new</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
