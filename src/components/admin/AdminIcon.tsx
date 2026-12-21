const PATHS = {
  overview: "M3 11.5h5.5V17H3zM11.5 3H17v14h-5.5zM3 3h5.5v5.5H3z",
  chart: "M3 3v14h14M6 13l3.5-4 2.5 2.5L17 6",
  people: "M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 16.5c0-2.8 2.4-4.5 5.5-4.5s5.5 1.7 5.5 4.5M13 3.8a3 3 0 0 1 0 5.4M14.8 12.4c2 .6 3.2 2 3.2 4.1",
  activity: "M10 17a7 7 0 1 0-7-7M10 6v4l2.8 1.8M3 14v3h3",
  team: "M10 2.5 16.5 5v4.5c0 4-2.7 6.7-6.5 8-3.8-1.3-6.5-4-6.5-8V5zM7.3 9.8l2 2 3.6-3.8",
  account: "M10 9.5a3.25 3.25 0 1 0 0-6.5 3.25 3.25 0 0 0 0 6.5ZM3.5 17c0-3 2.9-4.8 6.5-4.8s6.5 1.8 6.5 4.8",
  search: "M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12ZM13.5 13.5 17 17",
  download: "M10 3v9.5M6 9l4 4 4-4M3.5 17h13",
  trash: "M3.5 5.5h13M8 5V3h4v2M5 5.5l.8 11.5h8.4L15 5.5M8.3 8.8v5M11.7 8.8v5",
  mail: "M2.5 4.5h15v11h-15zM3 5l7 6 7-6",
  phone: "M4 3h3.2l1.5 3.8-2 1.4a10 10 0 0 0 5.1 5.1l1.4-2L17 12.8V16c0 .6-.5 1-1 1C9 17 3 11 3 4c0-.5.4-1 1-1Z",
  chat: "M3 17l1.2-3.6A7 7 0 1 1 6.8 16zM7.5 8.5h5M7.5 11h3",
  copy: "M7 7h10v10H7zM13 7V3H3v10h4",
  close: "M4.5 4.5l11 11M15.5 4.5l-11 11",
  check: "M4 10.5 8 14.5 16 6",
  out: "M8 3H3v14h5M8 10h9M13.5 6.5 17 10l-3.5 3.5",
  site: "M8 4H3v13h13v-5M11 3h6v6M17 3l-8 8",
  left: "M12 4l-6 6 6 6",
  right: "M8 4l6 6-6 6",
} as const;

export type AdminIconName = keyof typeof PATHS;

export function AdminIcon({ name, className = "size-[18px]" }: { name: AdminIconName; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
