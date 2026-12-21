import Link from "next/link";
import { count } from "@/lib/admin/shared";
import { AdminIcon } from "./AdminIcon";

export function Pages({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages < 2) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center justify-center gap-4 text-sm">
      {page > 1 && (
        <Link href={href(page - 1)} className="ad-btn">
          <AdminIcon name="left" className="size-4" /> Previous
        </Link>
      )}
      <span className="text-muted">
        Page {count(page)} of {count(pages)}
      </span>
      {page < pages && (
        <Link href={href(page + 1)} className="ad-btn">
          Next <AdminIcon name="right" className="size-4" />
        </Link>
      )}
    </nav>
  );
}
