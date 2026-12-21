"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { checkDetails, clean, splitPhone, type Country, type WaitlistErrors, type WaitlistField, type WaitlistResult } from "@/lib/waitlist";
import { ContourField, ContourSphere } from "../Engraved";
import { Magnetic } from "../Magnetic";
import { PageLink } from "../PageLink";

const FIELDS: WaitlistField[] = ["name", "email", "phone"];
const FALLBACK = "GB";

/** The visitor's country from their time zone, then their browser language. A guess they can change. */
function guessCountry(countries: Country[]) {
  const known = (iso?: string) => countries.find((c) => c.iso === iso)?.iso;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const match = countries.find(({ iso }) => {
      const region = new Intl.Locale(`und-${iso}`) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
      return (region.getTimeZones?.() ?? region.timeZones)?.includes(zone);
    });
    return match?.iso ?? known(new Intl.Locale(navigator.language).region);
  } catch {
    return undefined;
  }
}

export function Waitlist({ countries }: { countries: Country[] }) {
  const root = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);
  const choseCountry = useRef(false);
  const [values, setValues] = useState({ name: "", email: "", phone: "" });
  const [iso, setIso] = useState(FALLBACK);
  const [errors, setErrors] = useState<WaitlistErrors>({});
  const [message, setMessage] = useState("");
  const [joined, setJoined] = useState<{ email: string; phone: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const country = countries.find((c) => c.iso === iso) ?? countries[0];

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q(".wl-line > span"), {
        yPercent: 110,
        stagger: 0.1,
        duration: 1.3,
        scrollTrigger: { trigger: root.current, start: "top 65%" },
      });
      gsap.from(q(".wl-reveal"), { y: 30, opacity: 0, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 55%" } });
      gsap.fromTo(
        q(".wl-orb"),
        { scale: 0.6, yPercent: 30 },
        { scale: 1, yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } },
      );
    },
    { scope: root },
  );

  // After the first paint, because the server can't know where the visitor is. Also picks up
  // anything the browser filled in or the visitor typed before the page was ready.
  useEffect(() => {
    if (!form.current) return;
    const data = new FormData(form.current);
    const typed = (key: string) => String(data.get(key) ?? "");
    setValues({ name: typed("name"), email: typed("email"), phone: typed("phone") });
    const restored = typed("country");
    if (restored && restored !== FALLBACK) setIso(restored);
    else if (!choseCountry.current) setIso(guessCountry(countries) ?? FALLBACK);
  }, [countries]);

  useEffect(() => {
    if (!joined || !done.current) return;
    done.current.focus({ preventScroll: true });
    gsap.fromTo(done.current.children, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1 });
    gsap.fromTo(".wl-orb", { scale: 1 }, { scale: 1.15, duration: 0.6, yoyo: true, repeat: 1, ease: "power2.inOut" });
  }, [joined]);

  const pickCountry = (next: string) => {
    choseCountry.current = true;
    setIso(next);
    setErrors((e) => ({ ...e, phone: undefined }));
  };

  const edit = (field: WaitlistField, value: string) => {
    const split = field === "phone" ? splitPhone(value, countries, iso) : null;
    if (split) pickCountry(split.iso);
    setValues((v) => ({ ...v, [field]: split ? split.rest : field === "phone" ? value.trimStart() : value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
    setMessage("");
  };

  const showErrors = (next: WaitlistErrors) => {
    setErrors(next);
    const first = FIELDS.find((f) => next[f]);
    if (first) form.current?.querySelector<HTMLInputElement>(`#wl-${first}`)?.focus();
  };

  const send = (data: FormData) => {
    if (pending) return;
    setMessage("");
    const problems = checkDetails({ name: clean(data.get("name")), email: clean(data.get("email")), phone: clean(data.get("phone")) });
    if (Object.keys(problems).length) return showErrors(problems);

    startTransition(async () => {
      try {
        const res = await fetch("/api/waitlist", { method: "POST", body: data });
        if (!res.ok) throw new Error(`The waitlist answered ${res.status}`);
        const result: WaitlistResult = await res.json();
        if (result.ok) return setJoined(result);
        showErrors(result.errors);
        setMessage(result.message ?? "");
      } catch {
        setMessage(navigator.onLine ? "We couldn’t send your details. Refresh the page and try again." : "You seem to be offline. Reconnect and try again.");
      }
    });
  };

  const field = (name: WaitlistField) => ({
    id: `wl-${name}`,
    name,
    value: values[name],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => edit(name, e.target.value),
    required: true,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `wl-${name}-error` : undefined,
    className: "wl-input",
  });

  return (
    <section
      id="waitlist"
      ref={root}
      data-tone="white"
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--color-ice)_80%,transparent))] py-28"
    >
      <div aria-hidden className="wl-orb pointer-events-none absolute left-1/2 top-1/2 -ml-[62vmax] -mt-[62vmax] size-[124vmax]">
        <ContourField className="inset-0 size-full" />
      </div>
      <ContourSphere size="clamp(56px,12vw,190px)" depth={1} className="left-[5%] top-[3%] md:left-[6%] md:top-[16%]" />
      <ContourSphere size="clamp(44px,6vw,100px)" depth={0.7} className="bottom-[3%] right-[8%] md:bottom-[14%] md:right-[9%]" />

      <div className="container-x relative">
        <p className="wl-reveal eyebrow mx-auto flex">Early access</p>
        <h2 className="display mx-auto mt-8 text-center text-[clamp(2.5rem,6.4vw,7rem)]">
          <span className="wl-line line-mask">
            <span>The future of</span>
          </span>
          <span className="wl-line line-mask">
            <span>human transformation</span>
          </span>
          <span className="wl-line line-mask">
            <span>
              <em className="text-gradient">starts here.</em>
            </span>
          </span>
        </h2>
        <div className="wl-reveal mx-auto mt-12 max-w-3xl">
          {joined ? (
            <div ref={done} role="status" tabIndex={-1} className="glass glass-blur mx-auto max-w-xl rounded-[30px] p-8 text-center outline-none">
              <p className="label text-cornflower">Confirmed</p>
              <p className="display mt-4 text-4xl">You’re on the list.</p>
              <p className="mt-3 text-muted">We’ll be in touch when your world is ready to step into.</p>
              <p className="mt-5 text-sm leading-relaxed text-fg [overflow-wrap:anywhere]">
                {joined.email}
                <br />
                {joined.phone}
              </p>
            </div>
          ) : (
            <form
              ref={form}
              noValidate
              action={send}
              onSubmit={(e) => {
                // Sent by hand, so React doesn't clear the fields when something needs fixing.
                e.preventDefault();
                send(new FormData(e.currentTarget));
              }}
              className="grid gap-3 sm:grid-cols-2"
            >
              <div aria-hidden className="absolute -left-[9999px]">
                <label>
                  Leave blank <input type="text" name="company_site" tabIndex={-1} autoComplete="off" />
                </label>
              </div>

              <Field name="name" label="Full name" error={errors.name}>
                <input {...field("name")} type="text" autoComplete="name" autoCapitalize="words" maxLength={100} />
              </Field>

              <Field name="email" label="Email" error={errors.email}>
                <input {...field("email")} type="email" autoComplete="email" maxLength={254} />
              </Field>

              <Field name="phone" label="Phone number" error={errors.phone}>
                <div className="flex items-baseline gap-3">
                  <span className="wl-code">
                    {country.iso} +{country.code}
                    <svg aria-hidden viewBox="0 0 10 6" className="w-2.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="m1 1 4 4 4-4" />
                    </svg>
                    <select
                      name="country"
                      value={iso}
                      onChange={(e) => pickCountry(e.target.value)}
                      aria-label="Country code"
                      autoComplete="tel-country-code"
                    >
                      {countries.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {c.name} (+{c.code})
                        </option>
                      ))}
                    </select>
                  </span>
                  <input {...field("phone")} type="tel" autoComplete="tel-national" maxLength={40} />
                </div>
              </Field>

              <Magnetic strength={0.12} className="mt-1 sm:mt-0 sm:h-[4.75rem]">
                <button type="submit" aria-disabled={pending} className="btn btn-primary h-full w-full px-7 py-4 text-base">
                  {pending ? "Joining…" : "Join the waitlist"}
                </button>
              </Magnetic>

              <p aria-live="polite" className={message ? "text-center text-sm font-medium text-[#c8243f] sm:col-span-2" : "sr-only"}>
                {message}
              </p>
              <p className="text-center text-sm text-muted sm:col-span-2">
                We’ll only use these to contact you about early access. Read our{" "}
                <PageLink href="/privacy" className="text-fg underline decoration-line underline-offset-4 transition-colors hover:text-cobalt hover:decoration-cobalt">
                  privacy notice
                </PageLink>
                .
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ name, label, error, children }: { name: WaitlistField; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className={`glass glass-blur wl-field ${error ? "is-wrong" : ""}`}>
        <label htmlFor={`wl-${name}`}>{label}</label>
        {children}
      </div>
      <p id={`wl-${name}-error`} role="alert" className={error ? "px-5 pt-2 text-sm font-medium text-[#c8243f]" : "sr-only"}>
        {error}
      </p>
    </div>
  );
}
