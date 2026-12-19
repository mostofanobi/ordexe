import Image from "next/image";
import Link from "next/link";

const CONFIG = {
  brand: "Ordexe",
  badge: "Free forever on Basic · 0% commission",
  heading: "Launch a Beautiful, Mobile-friendly Online Store in Minutes.",
  subheading:
    "Easily manage your entire product catalog and receive customer orders directly in your WhatsApp inbox - without paying any commissions or transaction fees.",
  primaryCta: { label: "Start for free", href: "/signup" },
  secondaryCta: { label: "See how it works", href: "#steps" },
  nav: [
    { label: "Features", href: "#features" },
    { label: "How it works", href: "#steps" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
};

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

function DesktopFrame() {
  return (
    <div
      aria-hidden
      className="hidden rounded-3xl border border-black/10 bg-white p-2 shadow lg:block lg:w-[88%]"
    >
      <div className="relative aspect-2560/1568 w-full overflow-hidden rounded-2xl border border-black/10 bg-white">
        <Image
          src="/images/step-1.png"
          alt=""
          fill
          loading="eager"
          sizes="(min-width: 1024px) 1050px, 0px"
          className="object-cover object-center"
        />
      </div>
    </div>
  );
}

function MobileFrame() {
  return (
    <div
      aria-hidden
      className="relative mx-auto w-65 rounded-[44px] border border-black/10 bg-white p-2 shadow-xl sm:w-[290px] lg:absolute lg:right-8 lg:top-1/2 lg:mx-0 lg:w-[22%] lg:max-w-[260px] lg:-translate-y-1/2"
    >
      <div className="relative aspect-9/19.5 w-full overflow-hidden rounded-[36px] bg-neutral-950">
        <video
          src="https://ordexe.app/videos/1.mp4"
          autoPlay
          loop
          muted
          playsInline
          className="size-full object-cover"
        />
      </div>
    </div>
  );
}

export default function OrdexeHero() {
  return (
    <section
      id="hero"
      className="relative isolate overflow-hidden text-neutral-900"
    >
      {/* Band 1: Header rail */}
      <header className="border-b border-black/[0.08] bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between border-x border-black/[0.08] px-6 py-4 sm:px-10">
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

          <nav className="hidden items-center gap-7 text-sm text-neutral-500 md:flex">
            {CONFIG.nav.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="transition-colors hover:text-neutral-900"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <Link
            href={CONFIG.primaryCta.href}
            className="inline-flex items-center rounded-full border border-black/10 bg-white px-4 py-1.5 text-xs font-medium text-neutral-900 shadow-2xs transition-colors hover:bg-neutral-100"
          >
            {CONFIG.primaryCta.label}
          </Link>
        </div>
      </header>

      {/* Band 3: Hero copy inside borders */}
      <div className="border-b border-black/[0.08] bg-white">
        <div className="mx-auto max-w-[1200px] border-x border-black/[0.08] px-6 py-16 text-center sm:px-10 lg:py-24">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-200/70 bg-blue-50/70 px-3 py-1 text-xs font-medium text-[#2563eb]">
            <span aria-hidden className="size-1.5 rounded-full bg-[#3b8bff]" />
            {CONFIG.badge}
          </p>

          <h1 className="mx-auto mt-5 max-w-3xl text-pretty text-4xl font-light leading-[1.06] tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl">
            {CONFIG.heading}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-neutral-500 lg:text-lg">
            {CONFIG.subheading}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={CONFIG.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),0_6px_16px_-6px_rgba(0,0,0,0.5)] transition-opacity hover:opacity-85"
            >
              {CONFIG.primaryCta.label}
            </Link>
            <a
              href={CONFIG.secondaryCta.href}
              className="inline-flex items-center rounded-full border border-neutral-200 bg-white px-5 py-3 text-sm font-medium text-neutral-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors hover:bg-neutral-100"
            >
              {CONFIG.secondaryCta.label}
            </a>
          </div>
        </div>
      </div>

      {/* Band 4: Devices showcase strictly inside the bordered rails */}
      <div className="relative border-b border-black/[0.08]">
        <div className="bg-grid relative mx-auto max-w-[1200px] border-x border-black/[0.08] p-6 sm:p-10 lg:p-12">
          <div className="relative">
            <DesktopFrame />
            <MobileFrame />
          </div>
        </div>
      </div>
    </section>
  );
}
