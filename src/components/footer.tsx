import Link from "next/link";

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit brand copy, links and legal text here                       */
/* -------------------------------------------------------------------------- */
type FooterLink = {
  label: string;
  href: string;
};

type FooterGroup = {
  title: string;
  links: FooterLink[];
};

const CONFIG = {
  brand: "Ordexe",
  tagline:
    "Ordexe helps shops launch fast, mobile-friendly storefronts and receive orders directly on WhatsApp.",
  cta: {
    heading: "Ready to launch your store?",
    subheading:
      "Create your storefront in minutes and start receiving orders on WhatsApp today.",
    button: { label: "Start for free", href: "/signup" },
  },
  groups: [
    {
      title: "Product",
      links: [
        { label: "Overview", href: "#hero" },
        { label: "How it works", href: "#steps" },
        { label: "Pricing", href: "#pricing" },
        { label: "FAQ", href: "#faq" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Start for free", href: "/signup" },
        { label: "Pro plan", href: "/signup?plan=pro" },
        { label: "Refund policy", href: "/refund-policy" },
        { label: "Support", href: "#faq" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "#hero" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
        { label: "Back to top", href: "#hero" },
      ],
    },
  ] as FooterGroup[],
  legal: [
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Refund Policy", href: "/refund-policy" },
  ] as FooterLink[],
  copyright: "© 2026 Ordexe. All rights reserved.",
};

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-linear-to-b from-white to-neutral-100 pt-20">
      {/* Top dark CTA card with soft top atmospheric glow */}
      {/* <div className="relative mx-4 overflow-hidden rounded-[28px] bg-black px-6 py-16 text-center text-white sm:mx-6 sm:px-10 sm:py-20 lg:rounded-[34px] lg:py-24">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(68% 92% at 50% -12%, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.45) 28%, rgba(255,255,255,0.12) 52%, rgba(0,0,0,0) 76%), radial-gradient(40% 55% at 8% -5%, rgba(255,255,255,0.35) 0%, transparent 70%), radial-gradient(40% 55% at 92% -5%, rgba(255,255,255,0.35) 0%, transparent 70%)",
          }}
        />

        <div className="relative mx-auto flex max-w-xl flex-col items-center">
          <h2 className="text-3xl font-normal tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
            {CONFIG.cta.heading}
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-300 sm:text-base">
            {CONFIG.cta.subheading}
          </p>
          <Link
            href={CONFIG.cta.button.href}
            className="mt-7 inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-medium text-neutral-900 shadow-[0_8px_24px_rgba(255,255,255,0.16)] transition-colors hover:bg-neutral-100"
          >
            {CONFIG.cta.button.label}
          </Link>
        </div>
      </div> */}

      {/* Footer links card */}
      <div className="relative z-10 mx-4 mt-8 rounded-[24px] border border-border bg-white p-6 shadow-[0_12px_40px_-16px_rgba(0,0,0,0.08)] sm:mx-6 sm:mt-12 sm:p-10 lg:mx-auto lg:max-w-[1080px] lg:p-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,0.65fr))]">
          <div>
            <a
              href="#hero"
              className="inline-flex items-center gap-2.5 text-neutral-900"
            >
              <span className="grid size-7 place-items-center rounded-lg bg-neutral-950 text-white">
                <BrandMark />
              </span>
              <span className="text-base font-medium tracking-tight">
                {CONFIG.brand}
              </span>
            </a>

            <p className="mt-4 max-w-[270px] text-xs leading-relaxed text-neutral-500">
              {CONFIG.tagline}
            </p>

            <div className="mt-5 flex items-center gap-3.5 text-neutral-700">
              <SocialLinks />
            </div>
          </div>

          {CONFIG.groups.map((group) => (
            <div key={group.title}>
              <p className="text-xs font-medium text-neutral-900">
                {group.title}
              </p>
              <ul className="mt-3.5 space-y-2.5 text-xs">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <FooterNavLink href={link.href} label={link.label} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-6 text-[11px] text-neutral-400 sm:flex-row sm:items-center">
          <p>{CONFIG.copyright}</p>
          <div className="flex flex-wrap items-center gap-5">
            {CONFIG.legal.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-neutral-700"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Full-width oversized brand watermark */}
      <p
        aria-hidden
        className="pointer-events-none select-none w-full overflow-hidden pt-4 text-center text-[25vw] font-bold leading-[0.76] tracking-tighter text-transparent bg-linear-to-b from-neutral-200/90 via-neutral-200/50 to-transparent bg-clip-text"
      >
        {CONFIG.brand}
      </p>
    </footer>
  );
}

function FooterNavLink({ href, label }: FooterLink) {
  const className = "text-neutral-500 transition-colors hover:text-neutral-900";
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

function SocialLinks() {
  const linkClass = "transition-colors hover:text-black";
  return (
    <>
      <a href="#hero" aria-label="X" className={linkClass}>
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <a href="#hero" aria-label="Instagram" className={linkClass}>
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="2" y="2" width="20" height="20" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle
            cx="17.5"
            cy="6.5"
            r="0.8"
            fill="currentColor"
            stroke="none"
          />
        </svg>
      </a>
      <a href="#hero" aria-label="WhatsApp" className={linkClass}>
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
        </svg>
      </a>
      <a href="#hero" aria-label="LinkedIn" className={linkClass}>
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </a>
    </>
  );
}

function BrandMark() {
  return (
    <svg aria-hidden viewBox="0 0 256 256" fill="none" className="size-3.5">
      <path
        d="M 228 0 C 172.772 0 128 44.772 128 100 L 128 0 L 0 0 L 0 28 C 0 83.228 44.772 128 100 128 L 0 128 L 0 256 L 28 256 C 83.228 256 128 211.228 128 156 L 128 256 L 256 256 L 256 228 C 256 172.772 211.228 128 156 128 L 256 128 L 256 0 Z"
        fill="currentColor"
      />
    </svg>
  );
}
