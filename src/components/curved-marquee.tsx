"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/* -------------------------------------------------------------------------- */
/*  CONFIG                                                                    */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  // One list per row. Plain text for now; swap the <span> in the JSX for an
  // <img> / inline SVG if you want real logos.
  rows: [
    [
      "Stripe",
      "PayPal",
      "Visa",
      "Mastercard",
      "Apple Pay",
      "Google Pay",
      "Klarna",
      "Square",
      "Adyen",
      "Wise",
      "Razorpay",
      "Payoneer",
    ],
    [
      "FedEx",
      "DHL",
      "UPS",
      "USPS",
      "Aramex",
      "DPD",
      "GLS",
      "Royal Mail",
      "Canada Post",
      "ShipBob",
      "Shippo",
      "EasyPost",
    ],
    [
      "Instagram",
      "Facebook",
      "WhatsApp",
      "TikTok",
      "Pinterest",
      "Mailchimp",
      "Klaviyo",
      "Zapier",
      "Slack",
      "QuickBooks",
      "Xero",
      "Google Shopping",
    ],
  ],

  // Direction per row: -1 = right to left, 1 = left to right
  directions: [-1, 1, -1],
  // Resting speed per row (px per second)
  speeds: [38, 46, 40],

  // Scroll reaction: extra speed = scroll speed * scrollBoost (capped at maxBoost)
  scrollBoost: 0.5,
  maxBoost: 900,
  boostSmooth: 6, // higher = reacts and settles faster

  // Sizes
  mobileBreakpoint: 768, // px
  slot: { desktop: 230, mobile: 150 }, // width reserved per item
  rowGap: { desktop: 112, mobile: 76 }, // vertical distance between rows
  curve: { max: 70, ratio: 0.04 }, // arc height = min(max, width * ratio)
};

// Different type styles so the words feel like a mix of brands
const STYLES = [
  "font-bold tracking-tight",
  "font-light tracking-wide",
  "font-semibold uppercase tracking-[0.18em] !text-sm md:!text-base",
  "font-mono tracking-tight",
  "font-serif italic",
];

export default function CurvedMarquee() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current!;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-row]")).map(
      (rowEl, r) => ({
        rowEl,
        items: Array.from(rowEl.querySelectorAll<HTMLElement>("[data-item]")),
        dir: CONFIG.directions[r] ?? -1,
        speed: CONFIG.speeds[r] ?? 40,
        pos: r * 90, // start offset so the rows are not lined up
      }),
    );

    let W = 0;
    let slot = 0;
    let amp = 0;

    const measure = () => {
      W = el.offsetWidth;
      const mobile = W < CONFIG.mobileBreakpoint;
      slot = mobile ? CONFIG.slot.mobile : CONFIG.slot.desktop;
      const gap = mobile ? CONFIG.rowGap.mobile : CONFIG.rowGap.desktop;
      amp = Math.min(CONFIG.curve.max, W * CONFIG.curve.ratio);

      rows.forEach((row, r) => {
        row.rowEl.style.top = `${amp + r * gap}px`;
        row.items.forEach((it) => (it.style.width = `${slot}px`));
      });
    };

    // Places every item on the arc: x from the row position (wrapped around),
    // y and rotation from where that x sits on the curve.
    const layout = () => {
      rows.forEach((row) => {
        const total = Math.max(row.items.length * slot, W + slot * 2);
        row.items.forEach((it, i) => {
          const x = ((((i * slot + row.pos) % total) + total) % total) - slot;
          const n = (x + slot / 2 - W / 2) / (W / 2); // -1 left edge, 0 center, 1 right edge
          const y = -amp * n * n; // edges are higher, center is lowest
          const angle = (Math.atan((-4 * amp * n) / W) * 180) / Math.PI;
          it.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
        });
      });
    };

    measure();
    layout();

    const ro = new ResizeObserver(() => {
      measure();
      layout();
    });
    ro.observe(el);

    if (reduceMotion) {
      return () => ro.disconnect();
    }

    // Only animate while the marquee is on screen
    let visible = true;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(el);

    let lastY = window.scrollY;
    let boost = 0;

    const tick = (_time: number, deltaMs: number) => {
      if (!visible) return;
      const dt = Math.min(deltaMs, 50) / 1000;

      // Scroll speed (px/s) pushes the marquee faster, then eases back
      const y = window.scrollY;
      const velocity = Math.abs(y - lastY) / Math.max(dt, 0.001);
      lastY = y;
      const target = Math.min(velocity * CONFIG.scrollBoost, CONFIG.maxBoost);
      boost += (target - boost) * Math.min(1, dt * CONFIG.boostSmooth);

      rows.forEach((row) => {
        row.pos += row.dir * (row.speed + boost) * dt;
      });
      layout();
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div
      ref={box}
      className="relative h-[320px] w-full overflow-hidden md:h-[380px]"
    >
      {CONFIG.rows.map((names, r) => (
        <div key={r} data-row className="absolute left-0 w-full">
          {names.map((name, i) => (
            <span
              key={name}
              data-item
              className={`absolute left-0 top-0 whitespace-nowrap text-center text-lg text-white/75 will-change-transform md:text-2xl ${
                STYLES[(i * 3 + r) % STYLES.length]
              }`}
            >
              {name}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}
