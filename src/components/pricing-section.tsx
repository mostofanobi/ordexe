"use client";

import { useState } from "react";
import Link from "next/link";

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit text, prices and links here                                 */
/* -------------------------------------------------------------------------- */
type Plan = {
  name: string;
  tagline: string;
  price: { monthly: string; yearly: string }; // per month
  note: { monthly: string; yearly: string };
  includedTitle: string;
  features: string[];
  cta: string;
  href: string;
  popular?: boolean;
};

const CONFIG = {
  label: "Pricing",
  heading: "Start Free, Scale Without Limits",
  subheading: "Start free today. Paying yearly saves up to 17%.",
  currency: "৳",
  saveBadge: "Save 17%",
  defaultYearly: true,

  plans: [
    {
      name: "Basic",
      tagline: "Start selling for free.",
      price: { monthly: "0", yearly: "0" },
      note: {
        monthly: "Free forever, no card required",
        yearly: "Free forever, no card required",
      },
      includedTitle: "What's included:",
      features: [
        "Unlimited products",
        "1 image per product",
        "CSV import",
        "30 orders per month",
        "1 staff account",
      ],
      cta: "Start for free",
      href: "/signup",
    },
    {
      name: "Pro",
      tagline: "For shops that are growing.",
      // The yearly price comes from your screenshot (৳4,990 / 12 ≈ ৳416).
      // The monthly price was not in it: ৳500 is a placeholder, set your real one.
      price: { monthly: "500", yearly: "416" },
      note: { monthly: "Billed monthly", yearly: "Billed yearly at ৳4,990" },
      includedTitle: "Everything in Basic, plus:",
      features: [
        "Unlimited images per product",
        "Unlimited orders per month",
        "Remove SEO branding",
        "Multiple stores",
      ],
      cta: "Get started with Pro",
      href: "/signup?plan=pro",
      popular: true,
    },
  ] as Plan[],

  notice: {
    title: "No automatic renewals.",
    text: "We email an invoice before your plan ends.",
    cta: "Refund policy",
    href: "/refund-policy",
  },

  footnote:
    "Monthly = 30 days, yearly = 365 days. A 2–3.3% processing charge is added on the payment page, depending on the method.",
};

export default function PricingSection() {
  const [yearly, setYearly] = useState(CONFIG.defaultYearly);
  const period = yearly ? "yearly" : "monthly";

  return (
    <section
      id="pricing"
      className="relative overflow-hidden px-4 py-16 lg:py-24"
    >
      {/* Soft light in the corner, like the reference */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 size-[560px] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.28),transparent_65%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-5xl rounded-4xl lg:rounded-[44px]">
        {/* Heading */}
        <div className="text-center">
          <h2 className="mt-5 text-4xl font-light tracking-tight lg:text-6xl">
            Start Free <br /> Upgrade Anytime
          </h2>
          {/* <p className="mt-4 text-base text-neutral-500 lg:text-lg">
            {CONFIG.subheading}
          </p> */}
        </div>

        {/* Billing toggle */}
        <div className="mt-8 flex items-center justify-center gap-3 text-sm font-light">
          <button
            type="button"
            onClick={() => setYearly(false)}
            className={yearly ? "text-neutral-400" : "text-neutral-900"}
          >
            Monthly
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={yearly}
            aria-label="Bill yearly"
            onClick={() => setYearly((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              yearly ? "bg-neutral-900" : "bg-neutral-300"
            }`}
          >
            <span
              className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform ${
                yearly ? "translate-x-5" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => setYearly(true)}
            className={`flex items-center gap-2 ${
              yearly ? "text-neutral-900" : "text-neutral-400"
            }`}
          >
            Yearly
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-600">
              {CONFIG.saveBadge}
            </span>
          </button>
        </div>

        {/* Plans: gray container, the popular plan sits on a white card */}
        <div className="mt-10 grid gap-2 rounded-4xl bg-neutral-100 p-2 md:grid-cols-2">
          {CONFIG.plans.map((plan) => {
            const price = plan.price[period];
            return (
              <article
                key={plan.name}
                className={`flex flex-col rounded-3xl p-6 lg:p-8 ${
                  plan.popular
                    ? "bg-white shadow-[0_10px_40px_-12px_rgba(0,0,0,0.15)]"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <PlanIcon popular={plan.popular} />
                  {plan.popular && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-600">
                      <FlameIcon />
                      Popular
                    </span>
                  )}
                </div>

                <h3 className="mt-5 text-xl font-medium">{plan.name}</h3>
                <p className="mt-1 text-sm text-neutral-500">{plan.tagline}</p>

                <p className="mt-6 flex items-baseline gap-1.5">
                  <span className="text-5xl font-medium tracking-tight lg:text-6xl">
                    {CONFIG.currency}
                    {price}
                  </span>
                  {price !== "0" && (
                    <span className="text-sm text-neutral-400">/month</span>
                  )}
                </p>
                <p className="mt-2 text-sm text-neutral-500">
                  {plan.note[period]}
                </p>

                <hr className="my-6 border-border" />

                <p className="text-sm font-semibold">{plan.includedTitle}</p>
                <ul className="mt-4 space-y-3 text-sm text-neutral-700">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-3">
                      <CheckIcon />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  <Link
                    href={plan.href}
                    className="block rounded-full bg-black py-3.5 text-center text-sm font-medium text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12),0_6px_16px_-6px_rgba(0,0,0,0.5)] transition-opacity hover:opacity-85"
                  >
                    {plan.cta}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* Gradient notice card */}
        <div
          className="relative mt-2 overflow-hidden rounded-[32px] px-6 py-12 text-center"
          style={{
            background:
              "radial-gradient(55% 90% at 8% 25%, #f7e9a0 0%, transparent 65%), radial-gradient(50% 80% at 92% 95%, #a9c7ff 0%, transparent 65%), radial-gradient(45% 70% at 45% 105%, #ffbfe8 0%, transparent 65%), radial-gradient(45% 70% at 22% -5%, #cdb4ff 0%, transparent 65%), #f6f3ff",
          }}
        >
          <h3 className="text-xl font-medium tracking-tight">
            {CONFIG.notice.title}
          </h3>
          <p className="mt-2 text-sm text-neutral-600">{CONFIG.notice.text}</p>
          <Link
            href={CONFIG.notice.href}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition-opacity hover:opacity-85"
          >
            {CONFIG.notice.cta}
            <ArrowIcon />
          </Link>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-center text-xs leading-relaxed text-neutral-500">
          {CONFIG.footnote}
        </p>
      </div>
    </section>
  );
}

/* ----------------------------- small icons -------------------------------- */
function PlanIcon({ popular }: { popular?: boolean }) {
  if (popular) {
    return (
      <span
        aria-hidden
        className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-[#3b8bff] via-[#6366f1] to-[#a855f7] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_-6px_rgba(59,139,255,0.55)]"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor">
          <path d="M12 2.5C12.5 8.5 15.5 11.5 21.5 12C15.5 12.5 12.5 15.5 12 21.5C11.5 15.5 8.5 12.5 2.5 12C8.5 11.5 11.5 8.5 12 2.5Z" />
        </svg>
      </span>
    );
  }
  return (
    <span
      aria-hidden
      className="grid size-10 place-items-center rounded-xl bg-neutral-800"
    >
      <span className="size-3 rounded-full bg-white" />
    </span>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4 shrink-0 text-neutral-900"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function FlameIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-3.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
