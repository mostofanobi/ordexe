import Link from "next/link";
import GradientBlinds from "./gradient-blinds";

export default function GlassHero() {
  return (
    <section className="hero-surface relative isolate min-h-[125svh] overflow-hidden px-5 pb-12 pt-14 text-neutral-950 sm:px-8 sm:pt-16 lg:px-12 lg:pt-[8vh]">
      <GradientBlinds
        className="pointer-events-none absolute inset-0 -z-10"
        gradientColors={["#F8B77D", "#F46750", "#596DF2", "#DCE7FF"]}
        angle={20}
        blindCount={16}
        blindMinWidth={60}
        spotlightRadius={0.5}
        shine={0.4}
        relief={0.5}
        glow={0.4}
        sway={0.35}
        hoverTilt={0.6}
        clickEffect="ripple"
        noise={0.3}
        spotlightSoftness={1}
        spotlightOpacity={1}
        shineDirection="left"
        lightColor="#ffffff"
        speed={1}
        perspective={0}
        gradientSpeed={0}
        distortAmount={0}
        mirrorGradient={false}
        mouseDampening={0.15}
        idle="drift"
        intro
        lightMode
      />
      <div
        aria-hidden="true"
        className="hero-light-rays pointer-events-none absolute inset-0 -z-10"
      />
      <div
        aria-hidden="true"
        className="hero-light-ribbons pointer-events-none absolute inset-0 -z-10"
      />

      <div className="relative mx-auto w-full max-w-280">
        <div className="max-w-170">
          <p className="inline-flex items-center rounded-full border border-neutral-200/80 bg-white/75 px-3 py-1 text-xs font-medium text-neutral-600 shadow-sm backdrop-blur">
            Your online store, made simple
          </p>

          <h1 className="mt-3 max-w-170 text-[clamp(2.25rem,4.3vw,3.75rem)] font-normal leading-[1.02] tracking-[-0.055em]">
            Your store, ready for WhatsApp orders.
          </h1>

          <p className="mt-3 max-w-155 text-sm leading-relaxed text-neutral-600 sm:text-base">
            Build your storefront, manage products, and get orders on WhatsApp.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href="/signup"
              className="rounded-xl bg-neutral-950 px-5 py-2.5 text-sm font-medium text-white shadow-[0_8px_24px_rgba(0,0,0,0.16)] transition hover:-translate-y-0.5 hover:bg-neutral-800"
            >
              Start for free
            </Link>
            <Link
              href="#steps"
              className="rounded-xl border border-neutral-200 bg-white/80 px-5 py-2.5 text-sm font-medium text-neutral-800 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
            >
              See how it works
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="relative mx-auto mt-8 h-[clamp(300px,44vw,500px)] w-full max-w-280 sm:mt-10"
        >
          <div className="absolute left-[1%] top-0 h-[82%] w-[82%] overflow-hidden rounded-[22px] border border-white/80 bg-white/40 shadow-[0_28px_90px_rgba(55,58,68,0.16)] backdrop-blur-2xl sm:rounded-[30px]">
            <div className="flex h-9 items-center gap-1.5 border-b border-white/70 bg-white/35 px-3 backdrop-blur-xl sm:h-11 sm:px-4">
              <span className="size-2 rounded-full bg-[#ff6b5e]" />
              <span className="size-2 rounded-full bg-[#f7bd4f]" />
              <span className="size-2 rounded-full bg-[#53c76b]" />
            </div>
            <div className="flex h-[calc(100%-2.25rem)] items-center justify-center bg-white/25 text-xs text-neutral-500 backdrop-blur-xl sm:h-[calc(100%-2.75rem)] sm:text-sm">
              Desktop dashboard preview
            </div>
          </div>

          <div className="absolute bottom-0 right-[2%] z-10 h-[72%] w-[clamp(104px,16vw,196px)] overflow-hidden rounded-[28px] border-[5px] border-white/85 bg-white/45 shadow-[0_24px_60px_rgba(25,27,34,0.24)] backdrop-blur-2xl sm:rounded-[34px] sm:border-[6px]">
            <div className="absolute inset-1 flex items-center justify-center rounded-[22px] border border-white/80 bg-white/35 px-2 text-center text-[10px] leading-tight text-neutral-500 backdrop-blur-xl sm:rounded-[28px] sm:text-xs">
              Mobile dashboard preview
            </div>
            <div className="absolute left-1/2 top-2.25 h-1.75 w-10 -translate-x-1/2 rounded-full bg-neutral-900 sm:top-2.75 sm:h-2 sm:w-12" />
          </div>
        </div>
      </div>
    </section>
  );
}
