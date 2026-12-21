import type { Metadata } from "next";
import { Devices, PasswordForm } from "@/components/admin/AccountForms";
import { listSessions } from "@/lib/admin/data";
import { MIN_PASSWORD, requireAdmin } from "@/lib/admin/session";
import { ROLES } from "@/lib/admin/shared";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const admin = await requireAdmin("viewer", { allowOldPassword: true });
  const first = admin.mustChangePassword;
  const sessions = first ? [] : await listSessions();

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.035em]">{first ? "Choose your password" : "Account"}</h1>
      <p className="mt-2 max-w-xl text-muted">
        {first ? `Welcome, ${admin.name}. Swap the temporary password you were sent for one only you know.` : `${admin.email}. ${ROLES[admin.role].label}: ${ROLES[admin.role].can.toLowerCase()}.`}
      </p>

      <section aria-labelledby="password" className="ad-card mt-7 p-5 md:p-6">
        <h2 id="password" className="ad-title">
          Password
        </h2>
        {admin.role === "owner" ? (
          <p className="mt-2 max-w-xl text-muted">
            Yours is kept in your Vercel project, so you can’t be locked out. To change it, edit <code className="font-mono text-sm text-fg">ADMIN_PASSWORD</code> under Settings, Environment Variables, then redeploy. You’ll be signed out everywhere.
          </p>
        ) : (
          <PasswordForm email={admin.email} min={MIN_PASSWORD} />
        )}
      </section>

      {!first && (
        <section aria-labelledby="devices" className="ad-card mt-4 p-5 md:p-6">
          <h2 id="devices" className="ad-title">
            Where you’re signed in
          </h2>
          <Devices sessions={sessions} />
        </section>
      )}
    </>
  );
}
