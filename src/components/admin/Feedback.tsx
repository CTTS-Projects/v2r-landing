"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useTransition } from "react";
import type { Outcome } from "@/app/(admin)/admin/actions";
import { AdminIcon } from "./AdminIcon";

/* ───────── Messages: what just happened, at the foot of the screen ───────── */

type Note = Outcome & { key: number };
const Say = createContext<(note: Outcome) => void>(() => {});

export function Feedback({ children }: { children: React.ReactNode }) {
  const [note, setNote] = useState<Note | null>(null);
  const say = useCallback((next: Outcome) => setNote({ ...next, key: Date.now() }), []);

  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(null), note.ok ? 4000 : 8000);
    return () => clearTimeout(timer);
  }, [note]);

  return (
    <Say value={say}>
      {children}
      {/* A popover, so it stays visible above an open dialog. */}
      <Toast note={note} onClose={() => setNote(null)} />
    </Say>
  );
}

function Toast({ note, onClose }: { note: Note | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el?.showPopover) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (note) el.showPopover();
  }, [note]);
  return (
    <div
      ref={ref}
      popover="manual"
      role="status"
      className={`inset-auto bottom-24 left-1/2 m-0 max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-3 rounded-full border-0 py-2.5 pl-5 pr-2.5 text-sm font-medium text-white open:flex lg:bottom-8 ${note?.ok === false ? "bg-[#b01b33]" : "bg-navy"}`}
    >
      {note?.message}
      <button type="button" onClick={onClose} aria-label="Dismiss" className="grid size-8 place-items-center rounded-full hover:bg-white/15">
        <AdminIcon name="close" className="size-3.5" />
      </button>
    </div>
  );
}

export const useSay = () => useContext(Say);

/** Runs an admin action, then says how it went. A dropped connection becomes a message, not a crash. */
export function useAction() {
  const say = useSay();
  const [busy, start] = useTransition();
  const run = useCallback(
    <T extends Outcome>(action: () => Promise<T>, after?: (result: T) => void) =>
      start(async () => {
        try {
          const result = await action();
          // Undefined when the action sent us to another page, such as sign-in.
          if (!result) return;
          say(result);
          after?.(result);
        } catch (err) {
          if (isNavigation(err)) throw err;
          say({ ok: false, message: "That didn’t go through. Check your connection and try again." });
        }
      }),
    [say],
  );
  return [busy, run] as const;
}

/** Next signals a redirect by throwing; those must carry on up. */
const isNavigation = (err: unknown) => typeof (err as { digest?: unknown })?.digest === "string" && (err as { digest: string }).digest.startsWith("NEXT_");

/* ───────── Are you sure? ───────── */

export function Ask({
  open,
  title,
  children,
  action,
  busy,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  action: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal();
    if (!open && ref.current?.open) ref.current.close();
  }, [open]);
  return (
    <dialog ref={ref} className="ad-ask" aria-labelledby="ask-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && onClose()}>
      {/* Holds the padding, so a click on it isn't mistaken for a click on the backdrop. */}
      <div className="p-7">
        <h2 id="ask-title" className="text-xl font-semibold tracking-[-0.02em]">
          {title}
        </h2>
        <div className="mt-2 text-muted">{children}</div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="ad-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ad-btn is-danger-main" disabled={busy} onClick={onConfirm}>
            {action}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function CopyButton({ text, label, className = "ad-btn", hideLabel = "", done = "Copied." }: { text: string; label: string; className?: string; hideLabel?: "sr-only" | "max-md:sr-only" | ""; done?: string }) {
  const say = useSay();
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          say({ ok: true, message: done });
        } catch {
          say({ ok: false, message: "Your browser blocked copying." });
        }
      }}
    >
      <AdminIcon name="copy" className="size-4" />
      <span className={hideLabel}>{label}</span>
    </button>
  );
}
