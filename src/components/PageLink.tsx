"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { scrollToTarget } from "./SmoothScroll";

/** A link that scrolls smoothly when its target is on the current page, and navigates otherwise. */
export function PageLink({ href, ...props }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const here = usePathname();
  return (
    <Link
      href={href}
      onNavigate={(e) => {
        const [path, hash] = href.split("#");
        if (path && path !== here) return;
        e.preventDefault();
        scrollToTarget(hash ? `#${hash}` : 0);
      }}
      {...props}
    />
  );
}
