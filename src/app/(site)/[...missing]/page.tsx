import { notFound } from "next/navigation";

/** Any address that isn't a page. Sends it to not-found.tsx, inside the site's own layout. */
export default function Missing() {
  notFound();
}
