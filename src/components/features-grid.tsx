/* -------------------------------------------------------------------------- */
/*  CONTENT: edit heading and feature copy here                               */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  headingLine1: "Everything you need",
  headingLine2: "to sell online",
  subheading:
    "Built for speed on mobile—from catalog setup to WhatsApp checkout and custom domains.",
  whatsapp: {
    title: "Orders straight to WhatsApp.",
    description:
      "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
  },
  catalog: {
    title: "Your catalog, organized.",
    description:
      "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
  },
  discounts: {
    title: "Discounts and delivery your way.",
    description:
      "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
  },
  domain: {
    title: "Your store, your domain.",
    description:
      "Every store gets its own address at yourstore.ordexe.app. Customize the banner, sections and menu on any plan, and connect a domain you own on Pro.",
  },
};

export default function FeaturesGrid() {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-neutral-50 px-4 py-16 lg:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-4xl font-light tracking-tight text-neutral-900 lg:text-6xl">
            {CONFIG.headingLine1}
            <br />
            {CONFIG.headingLine2}
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-base text-neutral-500 lg:text-lg">
            {CONFIG.subheading}
          </p>
        </div>

        {/* Bento shell matching PricingSection & FaqSection */}
        <div className="mt-10 grid gap-2 rounded-4xl bg-neutral-100 p-2 md:grid-cols-12">
          {/* 1. Orders straight to WhatsApp (wide dark flagship card) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-neutral-950 p-6 text-white shadow-[0_20px_50px_-20px_rgba(0,0,0,0.4)] sm:p-8 md:col-span-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[radial-gradient(circle,rgba(37,211,102,0.22),rgba(59,139,255,0.12)_45%,transparent_70%)] blur-2xl transition-opacity duration-500 group-hover:opacity-100"
            />

            {/* Micro-UI: WhatsApp order message + dashboard sync */}
            <div
              aria-hidden
              className="relative mb-8 space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-2 font-medium text-emerald-400">
                  <span className="size-2 rounded-full bg-emerald-400" />
                  New WhatsApp Order · #1042
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-neutral-300">
                  Saved to dashboard
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-neutral-900/90 p-3.5 text-xs leading-relaxed text-neutral-300">
                <div className="flex items-center justify-between border-b border-white/10 pb-2 text-[11px] text-neutral-400">
                  <span>Nadia Rahman · +880 1711-000482</span>
                  <span className="font-semibold text-white">৳2,510</span>
                </div>
                <div className="mt-2.5 grid gap-1 text-[11.5px]">
                  <div className="flex justify-between">
                    <span>2× Classic Tee (Black, M)</span>
                    <span className="text-neutral-400">৳1,700</span>
                  </div>
                  <div className="flex justify-between">
                    <span>1× Canvas Tote (Natural)</span>
                    <span className="text-neutral-400">৳750</span>
                  </div>
                  <div className="flex justify-between text-neutral-400">
                    <span>Delivery · Inside Dhaka</span>
                    <span>৳60</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <h3 className="text-xl font-medium tracking-tight text-white">
                {CONFIG.whatsapp.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
                {CONFIG.whatsapp.description}
              </p>
            </div>
          </article>

          {/* 2. Your catalog, organized */}
          <article className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-[0_10px_40px_-14px_rgba(0,0,0,0.08)] sm:p-8 md:col-span-5">
            {/* Micro-UI: Catalog rows + CSV pill */}
            <div aria-hidden className="mb-8 space-y-2">
              <div className="flex items-center justify-between px-1 text-[11px] text-neutral-400">
                <span className="font-medium text-neutral-600">
                  Products · 3 categories
                </span>
                <span className="rounded-md border border-border bg-neutral-50 px-2 py-0.5 font-mono text-[10px] text-neutral-600">
                  catalog.csv
                </span>
              </div>

              {[
                {
                  name: "Classic Tee",
                  meta: "Apparel · 4 variants",
                  price: "৳850",
                  swatch: "bg-neutral-900",
                },
                {
                  name: "Everyday Hoodie",
                  meta: "Apparel · 64 in stock",
                  price: "৳1,950",
                  swatch: "bg-[#3b8bff]",
                },
                {
                  name: "Canvas Tote",
                  meta: "Bags · 120 in stock",
                  price: "৳750",
                  swatch: "bg-amber-500",
                },
              ].map((row, idx) => (
                <div
                  key={row.name}
                  className={`flex items-center justify-between rounded-2xl border border-border bg-neutral-50/70 px-3.5 py-2.5 transition-transform duration-300 ${
                    idx === 1
                      ? "group-hover:translate-x-1"
                      : "group-hover:translate-x-0.5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`size-7 shrink-0 rounded-lg ${row.swatch}`}
                    />
                    <div>
                      <p className="text-xs font-medium text-neutral-900">
                        {row.name}
                      </p>
                      <p className="text-[11px] text-neutral-500">{row.meta}</p>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-neutral-800">
                    {row.price}
                  </span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xl font-medium tracking-tight text-neutral-900">
                {CONFIG.catalog.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
                {CONFIG.catalog.description}
              </p>
            </div>
          </article>

          {/* 3. Discounts and delivery your way */}
          <article className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-[0_10px_40px_-14px_rgba(0,0,0,0.08)] sm:p-8 md:col-span-5">
            {/* Micro-UI: Coupon + delivery options */}
            <div aria-hidden className="mb-8 space-y-2.5">
              <div className="flex items-center justify-between rounded-2xl border border-dashed border-blue-300 bg-blue-50/60 px-4 py-3 transition-transform duration-300 group-hover:-translate-y-0.5">
                <div>
                  <p className="font-mono text-xs font-semibold tracking-wide text-blue-700">
                    WELCOME15
                  </p>
                  <p className="text-[11px] text-blue-600/80">
                    15% off · Min order ৳1,000
                  </p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-blue-600 shadow-xs">
                  Active
                </span>
              </div>

              <div className="space-y-1.5 rounded-2xl border border-border bg-neutral-50/70 p-3 text-xs">
                <div className="flex items-center justify-between text-neutral-700">
                  <span>Free delivery over ৳2,000</span>
                  <span className="size-2 rounded-full bg-emerald-500" />
                </div>
                <div className="flex items-center justify-between border-t border-border pt-1.5 text-[11px] text-neutral-500">
                  <span>Inside Dhaka · ৳60</span>
                  <span>Outside · ৳120</span>
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xl font-medium tracking-tight text-neutral-900">
                {CONFIG.discounts.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
                {CONFIG.discounts.description}
              </p>
            </div>
          </article>

          {/* 4. Your store, your domain (wide customization & domain card) */}
          <article className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-white p-6 shadow-[0_10px_40px_-14px_rgba(0,0,0,0.08)] sm:p-8 md:col-span-7">
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-24 -right-16 size-64 rounded-full bg-[radial-gradient(circle,rgba(59,139,255,0.12),transparent_70%)] blur-2xl"
            />

            {/* Micro-UI: Custom domain bar + theme swatches + section toggles */}
            <div
              aria-hidden
              className="relative mb-8 space-y-3 rounded-2xl border border-border bg-neutral-50/80 p-4 transition-transform duration-300 group-hover:-translate-y-0.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-white px-3.5 py-2 shadow-2xs">
                <div className="flex items-center gap-2 text-xs">
                  <span className="size-2 rounded-full bg-emerald-500" />
                  <span className="font-mono text-neutral-400">
                    yourstore.ordexe.app
                  </span>
                  <span className="text-neutral-300">→</span>
                  <span className="font-mono font-medium text-neutral-900">
                    www.yourshop.com
                  </span>
                </div>
                <span className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[10px] font-medium text-white">
                  Pro Domain
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-neutral-500">
                    Brand theme
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      "bg-[#3b8bff] ring-2 ring-[#3b8bff]/30 ring-offset-1",
                      "bg-indigo-500",
                      "bg-emerald-500",
                      "bg-rose-500",
                      "bg-neutral-900",
                    ].map((cls) => (
                      <span
                        key={cls}
                        className={`size-4 rounded-full ${cls}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  {["Banner", "Sections", "Menu"].map((part) => (
                    <span
                      key={part}
                      className="rounded-full border border-border bg-white px-2.5 py-0.5 text-neutral-600"
                    >
                      {part}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="relative">
              <h3 className="text-xl font-medium tracking-tight text-neutral-900">
                {CONFIG.domain.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-neutral-500">
                {CONFIG.domain.description}
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
