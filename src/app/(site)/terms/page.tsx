import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site, terms } from "@/lib/content";

export const metadata: Metadata = {
  title: "Terms of use",
  description: `The terms for using the ${site.name} website and a V2R account.`,
};

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Terms of use"
      title={
        <>
          The ground rules, <em className="text-gradient">in plain words.</em>
        </>
      }
      doc={terms}
    />
  );
}
