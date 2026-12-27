import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { deleteAccount } from "@/lib/content";

export const metadata: Metadata = {
  title: "Delete your account",
  description: deleteAccount.intro,
};

export default function DeleteAccountPage() {
  return (
    <LegalPage
      eyebrow="Your account"
      title={
        <>
          {/* The tight letter spacing would trim the tail of the y, so each line's gradient runs a little wider. */}
          Delete Your <em className="text-gradient box-decoration-clone pr-[0.06em]">Vision2Reality Account</em>
        </>
      }
      doc={deleteAccount}
    />
  );
}
