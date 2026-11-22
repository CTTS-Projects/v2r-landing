export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="20" cy="17" r="5.6" fill="var(--color-ember)" />
      <path d="M4.5 23.5h31" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
