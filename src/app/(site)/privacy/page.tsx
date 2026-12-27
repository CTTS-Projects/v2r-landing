import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { privacy, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${site.name} collects, uses and protects the details you give us.`,
};

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Privacy policy"
      title={
        <>
          Your details, <em className="text-gradient">handled with care.</em>
        </>
      }
      doc={privacy}
    />
  );
}
