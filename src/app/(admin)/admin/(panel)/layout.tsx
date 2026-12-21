import Link from "next/link";
import { AdminIcon } from "@/components/admin/AdminIcon";
import { AdminNav } from "@/components/admin/AdminNav";
import { Feedback } from "@/components/admin/Feedback";
import { LogoMark, Wordmark } from "@/components/Logo";
import { countNew } from "@/lib/admin/data";
import { requireAdmin } from "@/lib/admin/session";
import { ROLES } from "@/lib/admin/shared";
import { signOut } from "../actions";

/** The menu around every signed-in page. The pages do their own permission checks too. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin("viewer", { allowOldPassword: true });
  const fresh = await countNew();

  return (
    <Feedback>
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-50 rounded-full bg-cobalt px-4 py-2 text-sm font-medium text-white">
        Skip to content
      </a>
      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="border-line bg-white lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:border-r lg:p-5">
          <div className="flex items-center justify-between border-b border-line px-5 py-3 lg:border-0 lg:px-2 lg:py-2">
            <Link href="/admin" className="flex items-center gap-2.5 text-sapphire" aria-label="V2R admin, overview">
              <LogoMark className="size-9" />
              <Wordmark className="h-[18px] w-auto" />
              <span className="ml-1 text-sm font-medium text-muted">Admin</span>
            </Link>
            <form action={signOut} className="lg:hidden">
              <button className="ad-btn">Sign out</button>
            </form>
          </div>
          {!admin.mustChangePassword && <AdminNav owner={admin.role === "owner"} fresh={fresh} />}
          <div className="mt-auto hidden border-t border-line pt-4 lg:block">
            <a href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-medium text-muted transition-colors hover:bg-mist hover:text-fg">
              <AdminIcon name="site" className="size-5" />
              View website
            </a>
            <form action={signOut}>
              <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-medium text-muted transition-colors hover:bg-mist hover:text-fg">
                <AdminIcon name="out" className="size-5" />
                Sign out
              </button>
            </form>
            <p className="mt-3 truncate px-3 text-sm text-muted" title={admin.email}>
              <span className="font-medium text-fg">{admin.name === ROLES[admin.role].label ? admin.name : `${admin.name}, ${ROLES[admin.role].label.toLowerCase()}`}</span>
              <br />
              {admin.email}
            </p>
          </div>
        </aside>
        <main id="main" className="ad-page min-w-0 px-5 pb-28 pt-7 md:px-8 lg:px-10 lg:pb-16 lg:pt-10">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </Feedback>
  );
}
