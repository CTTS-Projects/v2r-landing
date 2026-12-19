import { DESCRIPTOR, MARK, WORDMARK } from "@/lib/brand";

/** The V2R mark: a head wearing a visor. Takes its colour from the text colour. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="currentColor" aria-hidden>
      <path className="lm-dome" d={MARK.dome} />
      <path className="lm-jaw" d={MARK.jaw} />
      <g className="lm-visor">
        <path d={MARK.strapLeft} />
        <path d={MARK.strapRight} />
        <path d={MARK.visor} />
        {/* A line of light that crosses the lens on hover (see .logo in globals.css) */}
        <clipPath id="lm-lens">
          <path d={MARK.visor} />
        </clipPath>
        <g clipPath="url(#lm-lens)">
          <path className="lm-glint" d="M-30 92L4 24H16L-18 92Z" fill="#fff" />
        </g>
      </g>
    </svg>
  );
}

/** "V2R", optionally with "VISION TO REALITY" set beneath it. */
export function Wordmark({ className = "h-5 w-auto", descriptor = false }: { className?: string; descriptor?: boolean }) {
  return (
    <svg viewBox={`0 0 ${WORDMARK.width} ${descriptor ? 85 : WORDMARK.height}`} className={className} fill="currentColor" aria-hidden>
      <path className="wm-l" d={WORDMARK.V} />
      <path className="wm-l" d={WORDMARK.two} />
      <path className="wm-l" d={WORDMARK.R} />
      {descriptor && <path className="wm-d" d={DESCRIPTOR.d} transform="translate(0 73)" />}
    </svg>
  );
}
