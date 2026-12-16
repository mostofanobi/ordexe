"use client";

import { useRef, type CSSProperties } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit the steps here                                              */
/* -------------------------------------------------------------------------- */
type StepRow = { title: string; meta: string };
type StepImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};
type Step = {
  title: string;
  description: string;
  image?: StepImage;
  card?: { header: string; rows: StepRow[]; cta: string };
};

const STEPS: Step[] = [
  {
    title: "Create your account",
    description: "Sign up in under a minute. All you need is an email address.",
    image: {
      src: "/images/Step-1.png",
      alt: "Create a new store screen showing store logo upload, store name, phone, store link, brand color options, and live storefront preview",
      width: 1860,
      height: 1424,
    },
  },
  {
    title: "Set up your store",
    description: "Add your products, prices and photos. Make it look like you.",
    card: {
      header: "Products",
      rows: [
        { title: "Classic Tee", meta: "$24.00 · 120 in stock" },
        { title: "Everyday Hoodie", meta: "$58.00 · 64 in stock" },
        { title: "Canvas Tote", meta: "$18.00 · 200 in stock" },
      ],
      cta: "Save products",
    },
  },
  {
    title: "Launch",
    description: "Connect payments, pick your link and go live with one click.",
    card: {
      header: "Go live",
      rows: [
        { title: "Store link", meta: "yourbrand.com" },
        { title: "Payments", meta: "Connected" },
        { title: "Delivery", meta: "Standard · 2 to 4 days" },
      ],
      cta: "Launch now",
    },
  },
  {
    title: "Get orders and manage them",
    description:
      "Track every order, update its status and keep your customers in the loop.",
    card: {
      header: "Orders",
      rows: [
        { title: "Order #1042", meta: "Paid · Packing" },
        { title: "Order #1041", meta: "Shipped · On the way" },
        { title: "Order #1040", meta: "Delivered" },
      ],
      cta: "Open dashboard",
    },
  },
];

/* -------------------------------------------------------------------------- */
/*  CONFIG: change look and motion here                                       */
/* -------------------------------------------------------------------------- */
const CONFIG = {
  heading: "Get started in 4 simple steps",

  // Line
  lineColor: "#111111",
  trackColor: "#d9dbd3", // light line that sits under the drawn one
  lineWidth: 1.5,

  // Dots
  dotSize: 16, // px
  dotActiveColor: "#111111",
  dotInactiveFill: "#fafafa", // should match the section background
  dotInactiveBorder: "#c4c7bd",
  dotRing: "rgba(17, 17, 17, 0.08)",

  // Where the line sits horizontally
  lineXMobile: 20, // px
  lineXDesktop: 0.08, // fraction of the width

  // Layout
  desktopBreakpoint: 1024, // px, matches Tailwind's `lg`

  // Top curve. Total top space = leadIn + curveHeight.
  leadIn: 80, // px of straight line right below the heading (desktop)
  curveHeight: 380, // px, vertical size of the S-curve (desktop)
  leadInMobile: 56, // same, below the desktop breakpoint
  curveHeightMobile: 260,
  curveRoundness: 0.65, // 0.5 = tighter S, 0.7 = rounder, softer bends

  // Motion
  headAt: 0.6, // fraction of the viewport height where the tip of the line sits
  smooth: 0.5, // seconds of smoothing on the line, 0 = instant
};

export default function StepsSection() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const wrapEl = wrap.current!;
      const trackEl = track.current!;
      const progressEl = progress.current!;
      const rows = Array.from(
        wrapEl.querySelectorAll<HTMLElement>(".step-row"),
      );
      const titles = Array.from(
        wrapEl.querySelectorAll<HTMLElement>(".step-title-wrap"),
      );
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      // Geometry shared by the path builder and the renderer
      const geo = {
        total: 0, // full path length
        ys: [] as number[], // y of sampled points along the path
        ls: [] as number[], // length at each sampled point
        dotYs: [] as number[], // y of each dot (= center of its title), relative to the wrapper
      };

      // Builds the path in real pixels: straight lead-in, smooth S-curve to the
      // left, then straight down. It ends exactly at the last dot.
      const buildPath = () => {
        const w = wrapEl.offsetWidth;
        const wrapTop = wrapEl.getBoundingClientRect().top;
        geo.dotYs = titles.map((t) => {
          const r = t.getBoundingClientRect();
          return r.top - wrapTop + r.height / 2;
        });
        const endY = geo.dotYs[geo.dotYs.length - 1];

        const desktop = w >= CONFIG.desktopBreakpoint;
        const lineX = desktop ? w * CONFIG.lineXDesktop : CONFIG.lineXMobile;
        const y0 = desktop ? CONFIG.leadIn : CONFIG.leadInMobile;
        const h = desktop ? CONFIG.curveHeight : CONFIG.curveHeightMobile;
        const k = h * CONFIG.curveRoundness;

        const d = `M ${w / 2} 0 V ${y0} C ${w / 2} ${y0 + k} ${lineX} ${y0 + h - k} ${lineX} ${y0 + h} V ${endY}`;

        trackEl.setAttribute("d", d);
        progressEl.setAttribute("d", d);
        geo.total = progressEl.getTotalLength();

        // Lookup table so we can find "length at a given y" for the line tip
        const N = 300;
        geo.ys = [];
        geo.ls = [];
        for (let i = 0; i <= N; i++) {
          const l = (geo.total * i) / N;
          geo.ys.push(progressEl.getPointAtLength(l).y);
          geo.ls.push(l);
        }

        if (!reduceMotion) {
          progressEl.style.strokeDasharray = `${geo.total}`;
        }
      };

      // Path length at a given y (the path is monotonic in y)
      const lengthAtY = (y: number) => {
        const { ys, ls, total } = geo;
        if (y <= ys[0]) return 0;
        if (y >= ys[ys.length - 1]) return total;
        let lo = 0;
        let hi = ys.length - 1;
        while (hi - lo > 1) {
          const mid = (lo + hi) >> 1;
          if (ys[mid] <= y) lo = mid;
          else hi = mid;
        }
        const t = (y - ys[lo]) / (ys[hi] - ys[lo] || 1);
        return ls[lo] + t * (ls[hi] - ls[lo]);
      };

      buildPath();

      // Rebuild the path (and trigger positions) when the layout changes
      const ro = new ResizeObserver(() => {
        buildPath();
        ScrollTrigger.refresh();
      });
      ro.observe(wrapEl);

      if (!reduceMotion) {
        // Per-step dot: inactive until the line reaches it
        const steps = rows.map((row) => {
          const dot = row.querySelector(".step-dot");

          gsap.set(dot, {
            backgroundColor: CONFIG.dotInactiveFill,
            borderColor: CONFIG.dotInactiveBorder,
            boxShadow: `0 0 0 0px ${CONFIG.dotRing}`,
          });

          const tl = gsap.timeline({ paused: true });
          tl.to(dot, {
            backgroundColor: CONFIG.dotActiveColor,
            borderColor: CONFIG.dotActiveColor,
            boxShadow: `0 0 0 8px ${CONFIG.dotRing}`,
            scale: 1.15,
            duration: 0.35,
            ease: "power2.out",
          });

          return { tl, on: false };
        });

        // The line tip. Both the drawn line and the dots read from `state.head`,
        // so a dot activates exactly when the line reaches it.
        const state = { head: 0 };

        const render = () => {
          progressEl.style.strokeDashoffset = `${
            geo.total - lengthAtY(state.head)
          }`;
          steps.forEach((s, i) => {
            const on = state.head >= geo.dotYs[i];
            if (on !== s.on) {
              s.on = on;
              if (on) s.tl.play();
              else s.tl.reverse();
            }
          });
        };

        // Y of the tip in wrapper coordinates
        const targetHead = () =>
          window.innerHeight * CONFIG.headAt -
          wrapEl.getBoundingClientRect().top;

        const instant = () => {
          gsap.killTweensOf(state);
          state.head = targetHead();
          render();
        };

        const follow = () =>
          gsap.to(state, {
            head: targetHead(),
            duration: CONFIG.smooth,
            ease: "power3.out",
            overwrite: true,
            onUpdate: render,
          });

        ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: follow,
          onRefresh: instant,
        });

        instant();
      }

      return () => ro.disconnect();
    },
    { scope: root },
  );

  const cssVars = {
    "--lx": `${CONFIG.lineXMobile}px`,
    "--lx-lg": `${CONFIG.lineXDesktop * 100}%`,
    "--top-space": `${CONFIG.leadInMobile + CONFIG.curveHeightMobile}px`,
    "--top-space-lg": `${CONFIG.leadIn + CONFIG.curveHeight}px`,
  } as CSSProperties;

  return (
    <section
      ref={root}
      className="relative overflow-hidden bg-neutral-50 py-24 text-neutral-900 lg:pb-32 lg:pt-90"
    >
      <h2 className="px-6 text-center text-5xl font-light tracking-tight lg:text-7xl">
        {CONFIG.heading}
      </h2>

      <div ref={wrap} className="relative mt-16" style={cssVars}>
        {/* Line: light track underneath, dark drawn line on top */}
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full"
          fill="none"
        >
          <path
            ref={track}
            stroke={CONFIG.trackColor}
            strokeWidth={CONFIG.lineWidth}
          />
          <path
            ref={progress}
            stroke={CONFIG.lineColor}
            strokeWidth={CONFIG.lineWidth}
          />
        </svg>

        {/* Space for the top curve */}
        <div
          aria-hidden
          className="h-[var(--top-space)] lg:h-[var(--top-space-lg)]"
        />

        {STEPS.map((step, i) => (
          <article
            key={step.title}
            className="step-row relative grid min-h-screen items-center gap-10 py-16 pl-[calc(var(--lx)+28px)] pr-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-16 lg:pl-[calc(var(--lx-lg)+56px)] lg:pr-[6%]"
          >
            <div>
              {/* <p className="mb-4 font-mono text-sm uppercase tracking-widest text-neutral-500">
                Step {String(i + 1).padStart(2, "0")}
              </p> */}

              {/* The dot lives here, so it is always centered on the title */}
              <div className="step-title-wrap relative">
                <span
                  aria-hidden
                  className="absolute -left-7 top-1/2 -translate-x-1/2 -translate-y-1/2 lg:-left-14"
                  style={{ width: CONFIG.dotSize, height: CONFIG.dotSize }}
                >
                  <span
                    className="step-dot block size-full rounded-full border-2"
                    style={{
                      backgroundColor: CONFIG.dotActiveColor,
                      borderColor: CONFIG.dotActiveColor,
                    }}
                  />
                </span>
                <h3 className="text-4xl font-light tracking-tight lg:text-5xl">
                  {step.title}
                </h3>
              </div>

              <p className="mt-4 max-w-md text-lg text-neutral-500">
                {step.description}
              </p>
            </div>

            <div>
              {step.image ? (
                <Image
                  src={step.image.src}
                  alt={step.image.alt}
                  width={step.image.width}
                  height={step.image.height}
                  sizes="(min-width: 1024px) 52vw, 100vw"
                  className="h-auto w-full"
                />
              ) : step.card ? (
                <MockCard {...step.card} />
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

type StepCard = NonNullable<Step["card"]>;

/* Placeholder visual. Replace with your own screenshot, e.g.
   <Image src="/step-1.png" alt="..." width={1200} height={800} className="rounded-3xl shadow-xl" /> */
function MockCard({ header, rows, cta }: StepCard) {
  return (
    <div className="overflow-hidden rounded-3xl border border-black/5 bg-[#1c1c1c] text-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.25)]">
      <div className="flex items-center gap-2 border-b border-white/10 px-5 py-4">
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="size-2.5 rounded-full bg-white/20" />
        <span className="ml-3 text-xs text-white/40">{header}</span>
      </div>

      <div className="space-y-3 p-6 lg:p-8">
        {rows.map((row) => (
          <div
            key={row.title}
            className="flex items-center gap-4 rounded-2xl bg-white/5 px-4 py-4"
          >
            <span className="size-10 shrink-0 rounded-xl bg-white/10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{row.title}</p>
              <p className="truncate text-xs text-white/40">{row.meta}</p>
            </div>
          </div>
        ))}

        <div className="mt-4 w-full rounded-full bg-white py-3 text-center text-sm font-medium text-black">
          {cta}
        </div>
      </div>
    </div>
  );
}
