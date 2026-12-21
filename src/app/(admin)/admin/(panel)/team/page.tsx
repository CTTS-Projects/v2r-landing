import type { Metadata } from "next";
import { TeamManager } from "@/components/admin/TeamManager";
import { listTeam } from "@/lib/admin/data";

export const metadata: Metadata = { title: "Team" };

export default async function TeamPage() {
  const team = await listTeam();
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-[-0.035em]">Team</h1>
      <p className="mt-2 max-w-xl text-muted">The people who can sign in here. Give each person their own sign-in, so the activity log shows who did what.</p>
      <TeamManager team={team} />
    </>
  );
}
