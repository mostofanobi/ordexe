/* -------------------------------------------------------------------------- */
/*  CONTENT: edit text here                                                   */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  accent: "#ff5a36", // color of the small label at the top
  label: "Key features",
  headingTop: "Everything you need", // dimmed line
  headingBottom: "to sell online", // bright line
  sideText:
    "Orders, products, discounts and your store address, all managed from one place.",

  // Placeholder store address shown in the domain card
  domain: "yourstore.yourbrand.app",

  whatsapp: {
    title: "Orders straight to WhatsApp.",
    description:
      "Shoppers check out on your store and the order arrives in your WhatsApp with the items, total and customer details, ready to confirm. Every order is also saved in your dashboard.",
  },
  catalog: {
    title: "Your catalog, organized.",
    description:
      "Add products with photos, variants, prices and stock, group them into categories, and import or export your catalog as CSV.",
    big: "CSV",
    caption: "Import or export your catalog",
  },
  discounts: {
    title: "Discounts and delivery your way.",
    description:
      "Create coupon codes, automatic order value discounts and free delivery offers, and set delivery options with their own fees.",
    big: "Free",
    caption: "Delivery offers and coupon codes",
  },
  domain_card: {
    title: "Your store, your domain.",
    // {domain} is replaced with CONFIG.domain
    description:
      "Every store gets its own address at {domain}. Customize the banner, sections and menu on any plan, and connect a domain you own on Pro.",
  },
  status: "Your store is live",
};

/* Shared card styles */
const card = "rounded-3xl border border-white/10 bg-[#101010] p-6 lg:p-7";
const cardTitle = "text-xl font-medium tracking-tight text-white lg:text-2xl";
const cardText = "mt-3 text-[15px] leading-relaxed text-white/55";

export default function FeaturesSection() {
  return (
    // `-mt-px relative z-10` overlaps the pinned hero by 1px so no seam shows between them
    <section className="relative z-10 -mt-px bg-black py-24 text-white lg:py-32">
      <div className="mx-auto max-w-[1200px] px-6">
        {/* Heading row */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span
              className="inline-block rounded-full border border-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: CONFIG.accent }}
            >
              {CONFIG.label}
            </span>
            <h2 className="mt-6 text-5xl font-medium leading-[1.05] tracking-tight lg:text-7xl">
              <span className="block text-white/40">{CONFIG.headingTop}</span>
              <span className="block text-white">{CONFIG.headingBottom}</span>
            </h2>
          </div>

          <p className="max-w-xs text-lg leading-relaxed text-white/50 lg:pb-3">
            {CONFIG.sideText}
          </p>
        </div>

        {/* Bento grid: 3 columns, staggered like the reference */}
        <div className="mt-14 grid gap-4 lg:min-h-[600px] lg:grid-cols-3">
          {/* Column 1: status pill + catalog */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-3xl border border-white/10 bg-[#101010] px-6 py-4">
              <span
                aria-hidden
                className="size-2.5 rounded-full bg-emerald-400 shadow-[0_0_0_4px_rgba(52,211,153,0.15)]"
              />
              <span className="text-[11px] font-semibold uppercase tracking-wider text-white/60">
                {CONFIG.status}
              </span>
            </div>

            <article className={`${card} flex flex-1 flex-col`}>
              <h3 className={cardTitle}>{CONFIG.catalog.title}</h3>
              <p className={cardText}>{CONFIG.catalog.description}</p>

              <div className="mt-auto pt-12">
                <p className="text-7xl font-light leading-none tracking-tight lg:text-8xl">
                  {CONFIG.catalog.big}
                </p>
                <p className="mt-3 text-white/45">{CONFIG.catalog.caption}</p>
              </div>
            </article>
          </div>

          {/* Column 2: discounts + domain */}
          <div className="flex flex-col gap-4">
            <article className={`${card} flex flex-1 flex-col`}>
              <h3 className={cardTitle}>{CONFIG.discounts.title}</h3>
              <p className={cardText}>{CONFIG.discounts.description}</p>

              <div className="mt-auto pt-12">
                <p className="text-7xl font-light leading-none tracking-tight lg:text-8xl">
                  {CONFIG.discounts.big}
                </p>
                <p className="mt-3 text-white/45">{CONFIG.discounts.caption}</p>
              </div>
            </article>

            <article className={card}>
              <h3 className={cardTitle}>{CONFIG.domain_card.title}</h3>
              <p className={cardText}>
                {CONFIG.domain_card.description.replace(
                  "{domain}",
                  CONFIG.domain,
                )}
              </p>
            </article>
          </div>

          {/* Column 3: the big highlighted card (light, so it pops on black) */}
          <article className="order-first flex flex-col rounded-3xl bg-[#f2f2f2] p-6 text-black shadow-[0_30px_80px_-30px_rgba(255,255,255,0.18)] lg:order-none lg:p-8">
            <h3 className="text-2xl font-medium tracking-tight lg:text-3xl">
              {CONFIG.whatsapp.title}
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-black/60">
              {CONFIG.whatsapp.description}
            </p>

            {/* Sample order message (placeholder numbers) */}
            <div className="mt-auto pt-10">
              <div className="rounded-2xl rounded-tl-md bg-[#d9fdd3] p-5 text-sm text-black/80">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-black/45">
                  New order · #1042
                </p>

                <div className="mt-3 space-y-1.5">
                  <div className="flex justify-between">
                    <span>Classic Tee × 2</span>
                    <span>$48.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Canvas Tote × 1</span>
                    <span>$18.00</span>
                  </div>
                  <div className="flex justify-between text-black/50">
                    <span>Delivery</span>
                    <span>$4.00</span>
                  </div>
                </div>

                <div className="mt-3 flex justify-between border-t border-black/10 pt-3 font-medium">
                  <span>Total</span>
                  <span>$70.00</span>
                </div>

                <p className="mt-3 text-black/55">Customer · Ava M.</p>
              </div>

              <div className="mt-3 inline-flex rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white">
                Confirm order
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
