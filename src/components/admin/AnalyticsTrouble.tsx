import type { Trouble } from "@/lib/admin/analytics";
import type { PeriodId } from "@/lib/admin/shared";

const TITLES: Record<Trouble, string> = {
  setup: "Connect Vercel to see your visitors here",
  token: "Vercel didn’t accept the access token",
  plan: "Vercel can’t go back that far",
  busy: "Vercel didn’t send the numbers",
};

/** Why there are no visitor numbers, and what to do about it. */
export function AnalyticsTrouble({ trouble, period, owner }: { trouble: Trouble; period: PeriodId; owner: boolean }) {
  const steps = trouble === "setup" || trouble === "token";
  return (
    <section className="ad-card mt-7 max-w-2xl p-6 md:p-8">
      <h2 className="text-xl font-semibold tracking-[-0.025em]">{TITLES[trouble]}</h2>
      {trouble === "busy" && <p className="mt-2 text-muted">It’s usually back within a minute. Reload the page to try again. Nothing is lost: visits are still being counted.</p>}
      {trouble === "plan" && (
        <p className="mt-2 text-muted">
          {period === "7d" ? "It refused the question, so reload the page to try again." : "How long visits are kept depends on your Vercel plan. The free plan keeps one month. Pick a shorter period above."}
        </p>
      )}
      {steps && !owner && <p className="mt-2 text-muted">Ask the owner of this admin to connect the site’s analytics.</p>}
      {steps && owner && (
        <>
          <p className="mt-2 text-muted">
            {trouble === "setup"
              ? "Vercel counts the visits. This page needs its permission to read them."
              : "It may have expired, or been made for a different project. Make a new one, replace the old one, then redeploy."}
          </p>
          <ol className="mt-6 list-decimal space-y-4 pl-5 marker:font-semibold marker:text-cobalt">
            <li className="pl-2">
              Open{" "}
              <a href="https://vercel.com/account/tokens" target="_blank" rel="noreferrer" className="font-medium text-cobalt underline underline-offset-4">
                your Vercel access tokens
              </a>{" "}
              and create one. Under <strong className="font-semibold">Scope</strong>, choose your team and then <strong className="font-semibold">this project only</strong>, so it can’t reach anything else.
            </li>
            <li className="pl-2">
              In this project on Vercel, go to Settings, Environment Variables. Add <code className="font-mono text-sm font-medium text-cobalt">ANALYTICS_TOKEN</code> with the token as its value, for
              Production, and mark it as sensitive.
            </li>
            <li className="pl-2">Redeploy the site, then come back here.</li>
          </ol>
          <p className="mt-6 text-sm text-muted">Treat the token like a password. Don’t send it to anyone or put it in the code.</p>
        </>
      )}
    </section>
  );
}
