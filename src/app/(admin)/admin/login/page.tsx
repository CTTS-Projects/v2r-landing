import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/LoginForm";
import { ContourField } from "@/components/Engraved";
import { LogoMark, Wordmark } from "@/components/Logo";
import { currentAdmin, missingSetup } from "@/lib/admin/session";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  await connection(); // read the settings when someone visits, not when the site is built
  const missing = missingSetup();
  if (!missing.length && (await currentAdmin())) redirect("/admin");

  return (
    <main id="main" className="relative grid min-h-svh place-items-center px-5 py-16">
      {/* Clipped in a layer of its own, so the rings can never widen the page or push the card away. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <ContourField className="left-1/2 top-1/2 size-[120vmax] -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="ad-card relative z-10 w-full max-w-md p-7 md:p-10">
        <div className="flex items-center gap-3 text-sapphire">
          <LogoMark className="size-11" />
          <Wordmark className="h-[22px] w-auto" />
        </div>
        {missing.length ? (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">Finish setting up to sign in</h1>
            <p className="mt-2 text-muted">
              The sign-in form appears here once {missing.length === 1 ? "this setting is" : "these settings are"} in place. Add {missing.length === 1 ? "it" : "them"} in Vercel under
              Settings, Environment Variables, for Production.
            </p>
            <dl className="mt-6 divide-y divide-line border-y border-line">
              {missing.map((m) => (
                <div key={m.name} className="py-4">
                  <dt className="font-mono text-sm font-medium text-cobalt">{m.name}</dt>
                  <dd className="mt-1 text-sm text-muted">{m.hint}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-sm">
              <strong className="font-semibold">Already added?</strong> Redeploy the site. New settings only reach it after a redeploy.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-8 text-2xl font-semibold tracking-[-0.03em]">Sign in to the admin</h1>
            <LoginForm />
          </>
        )}
      </div>
    </main>
  );
}
