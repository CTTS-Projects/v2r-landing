import { exportSignUps, isId } from "@/lib/admin/data";
import { readFilters, stageOf } from "@/lib/admin/shared";

/** Quotes a value, and stops a spreadsheet treating it as a formula. A phone number's "+" is fine. */
const cell = (value: string) => `"${value.replace(/^(?=[=+\-@\t\r])(?!\+\d)/, "'").replace(/"/g, '""')}"`;

/** The sign-ups as a spreadsheet file: ?ids=… for chosen people, otherwise the same filters as the list. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const ids = (params.get("ids") ?? "").split(",").filter(isId).slice(0, 500);
  const rows = await exportSignUps(readFilters(Object.fromEntries(params)), ids);

  const lines = [
    ["Full name", "Email", "Phone", "Country", "Stage", "Joined", "Notes"],
    ...rows.map((r) => [r.name, r.email, r.phone, r.country, stageOf(r.stage)!.label, r.joined, r.notes]),
  ].map((line) => line.map(cell).join(","));

  // The leading mark tells Excel the file is UTF-8, so accented names come out right.
  return new Response(`\uFEFF${lines.join("\r\n")}\r\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="v2r-waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
      "cache-control": "private, no-store",
    },
  });
}
