import { stageOf, type Stage } from "@/lib/admin/shared";

export function StageMark({ stage }: { stage: Stage }) {
  const { label, color } = stageOf(stage)!;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <i aria-hidden className="size-2.5 rounded-[3px]" style={{ background: color }} />
      {label}
    </span>
  );
}
