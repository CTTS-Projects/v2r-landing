import type { Metadata, Viewport } from "next";
import { fontClass } from "@/lib/fonts";
import "../globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "V2R admin", template: "%s | V2R admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#ffffff", colorScheme: "light" };

/** The admin's own page frame. It leaves out the public site's intro, cursor and smooth scrolling. */
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" className={fontClass}>
      <body className="ad">{children}</body>
    </html>
  );
}
