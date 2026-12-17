"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* -------------------------------------------------------------------------- */
/*  CONTENT: edit the steps here                                              */
/* -------------------------------------------------------------------------- */
type StepRow = { title: string; meta: string };
type Step = {
  title: string; // shown inside the pill
  description: string;
  panel: "prompt" | "list" | "card"; // what appears under the pill
  card?: { header: string; rows: StepRow[]; cta: string };
};

const STEPS: Step[] = [
  {
    title: "Create your account",
    description: "Sign up in under a minute. All you need is an email address.",
    panel: "prompt",
  },
  {
    title: "Set up your store",
    description: "Add your products, prices and photos. Make it look like you.",
    panel: "list",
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
    panel: "list",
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
    panel: "card",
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
  subheading:
    "Create your account, set up your store, launch and start managing orders, all from one place.",
  primaryCta: { label: "Create your account", href: "#" },
  secondaryCta: { label: "See how it works", href: "#steps" },

  // Background (same as the steps section: bg-neutral-50)
  background: "#fafafa",

  // Line
  lineColor: "#3b8bff",
  trackColor: "#d9dbd3", // light line that sits under the drawn one
  lineWidth: 1.5,

  // Dots (same as the steps section)
  dotSize: 16, // px
  dotActiveColor: "#3b8bff",
  dotInactiveFill: "#fafafa", // should match the section background
  dotInactiveBorder: "#c4c7bd",
  dotRing: "#3b8bff33",

  // Titles
  titleInactive: "#a3a3a3",
  titleActive: "#171717",

  // Line shape (desktop): straight, rounded elbow down, straight to the edge
  desktopBreakpoint: 1024, // px, matches Tailwind's `lg`
  elbowRadius: 16, // px
  elbowGap: 16, // px between the elbow and the next dot
  lineXMobile: 20, // px, vertical line position on mobile

  // Motion
  startDelay: 0.6, // seconds before the first draw
  drawDuration: 6, // seconds for the line to fill end to end
  holdDelay: 1.6, // seconds to rest when full and when empty, then it reverses
  pauseOffscreen: true,
};

export default function HeroSteps() {
  const root = useRef<HTMLElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const wrapEl = wrap.current!;
      const trackEl = track.current!;
      const progressEl = progress.current!;
      const items = Array.from(
        wrapEl.querySelectorAll<HTMLElement>(".hero-step"),
      );
      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const geo = {
        total: 0, // full path length
        anchors: [] as number[], // path length at each pill's icon
      };

      /* ---- Build the path from where the pills really are ---- */
      const buildPath = () => {
        const wr = wrapEl.getBoundingClientRect();
        const W = wrapEl.offsetWidth;
        const dots = items.map(
          (it) => it.querySelector<HTMLElement>(".hero-dot")!,
        );

        // The center of each dot is the point the line has to reach
        const pts = dots.map((el) => {
          const r = el.getBoundingClientRect();
          return {
            x: r.left - wr.left + r.width / 2,
            y: r.top - wr.top + r.height / 2,
          };
        });

        const desktop = W >= CONFIG.desktopBreakpoint;
        let d: string;

        if (desktop) {
          const a0 = pts[0];
          const a1 = pts[1];
          const r = CONFIG.elbowRadius;
          const nextLeft = dots[1].getBoundingClientRect().left - wr.left;
          const bx = nextLeft - CONFIG.elbowGap;
          d =
            `M 0 ${a0.y} H ${bx - r} Q ${bx} ${a0.y} ${bx} ${a0.y + r} ` +
            `V ${a1.y - r} Q ${bx} ${a1.y} ${bx + r} ${a1.y} H ${W}`;
        } else {
          const last = pts[pts.length - 1];
          d = `M ${pts[0].x} 0 V ${last.y}`;
        }

        trackEl.setAttribute("d", d);
        progressEl.setAttribute("d", d);
        geo.total = progressEl.getTotalLength();

        // Sample the path once, then snap each pill to its nearest sample
        const N = 500;
        const samples: { x: number; y: number; l: number }[] = [];
        for (let i = 0; i <= N; i++) {
          const l = (geo.total * i) / N;
          const p = progressEl.getPointAtLength(l);
          samples.push({ x: p.x, y: p.y, l });
        }
        geo.anchors = pts.map((a) => {
          let best = samples[0];
          let bestD = Infinity;
          for (const s of samples) {
            const dist = (s.x - a.x) ** 2 + (s.y - a.y) ** 2;
            if (dist < bestD) {
              bestD = dist;
              best = s;
            }
          }
          return best.l;
        });

        if (!reduceMotion) {
          progressEl.style.strokeDasharray = `${geo.total}`;
        }
      };

      /* ---- Per-step reveal (dot lights up, title darkens, panel fades in) ---- */
      const steps = items.map((it) => {
        const dot = it.querySelector(".hero-dot-inner")!;
        const title = it.querySelector(".hero-title")!;
        const panel = it.querySelector(".hero-panel")!;

        gsap.set(dot, {
          backgroundColor: CONFIG.dotInactiveFill,
          borderColor: CONFIG.dotInactiveBorder,
          boxShadow: `0 0 0 0px ${CONFIG.dotRing}`,
        });
        gsap.set(title, { color: CONFIG.titleInactive });
        gsap.set(panel, { autoAlpha: 0, y: 14, filter: "blur(6px)" });

        const tl = gsap.timeline({ paused: true });
        tl.to(
          dot,
          {
            backgroundColor: CONFIG.dotActiveColor,
            borderColor: CONFIG.dotActiveColor,
            boxShadow: `0 0 0 8px ${CONFIG.dotRing}`,
            scale: 1.15,
            duration: 0.35,
            ease: "power2.out",
          },
          0,
        )
          .to(title, { color: CONFIG.titleActive, duration: 0.35 }, 0)
          .to(
            panel,
            {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.55,
              ease: "power2.out",
            },
            0.12,
          );
        return { tl, on: false };
      });

      /* ---- Drive everything from one number: how far the line has filled ---- */
      const state = { p: 0 }; // 0 = empty, 1 = full

      const render = () => {
        const head = state.p * geo.total;
        progressEl.style.strokeDashoffset = `${geo.total - head}`;
        steps.forEach((s, i) => {
          const on = head >= geo.anchors[i] - 0.5;
          if (on !== s.on) {
            s.on = on;
            if (on) s.tl.play();
            else s.tl.reverse();
          }
        });
      };

      buildPath();

      if (reduceMotion) {
        // Static: full line, everything visible
        steps.forEach((s) => s.tl.progress(1));
      } else {
        // Fill, hold, then reverse (yoyo), forever
        const master = gsap.timeline({
          repeat: -1,
          yoyo: true,
          repeatDelay: CONFIG.holdDelay,
          delay: CONFIG.startDelay,
        });
        master.to(state, {
          p: 1,
          duration: CONFIG.drawDuration,
          ease: "none",
          onUpdate: render,
        });

        if (CONFIG.pauseOffscreen) {
          ScrollTrigger.create({
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => master.paused(!self.isActive),
          });
        }
        render();
      }

      // Rebuild when the layout changes (resize, fonts loading, etc.)
      const ro = new ResizeObserver(() => {
        buildPath();
        render();
      });
      ro.observe(wrapEl);

      return () => ro.disconnect();
    },
    { scope: root },
  );

  return (
    <section
      id="hero"
      ref={root}
      className="relative flex min-h-svh flex-col overflow-hidden pb-16 pt-10 lg:pb-20 lg:pt-12"
      style={{ backgroundColor: CONFIG.background }}
    >
      {/* Rail: the line sits behind the pills and panels */}
      <div ref={wrap} className="relative">
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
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

        <ol className="relative m-0 grid list-none gap-10 p-0 lg:grid-cols-4 lg:gap-8 lg:pl-[8%] lg:pr-[4%]">
          {STEPS.map((step, i) => (
            <li
              key={step.title}
              className={`hero-step relative pl-14 pr-6 lg:pl-0 lg:pr-0 ${
                i === 0 ? "lg:mt-0" : "lg:mt-16"
              }`}
            >
              {/* Dot sits on the line. The wrapper positions it, the inner span animates */}
              <span
                aria-hidden
                className="hero-dot absolute left-5 top-4 -translate-x-1/2 -translate-y-1/2 lg:left-2 lg:top-2"
                style={{ width: CONFIG.dotSize, height: CONFIG.dotSize }}
              >
                <span
                  className="hero-dot-inner block size-full rounded-full border-2"
                  style={{
                    backgroundColor: CONFIG.dotInactiveFill,
                    borderColor: CONFIG.dotInactiveBorder,
                  }}
                />
              </span>

              <h3 className="hero-title text-2xl font-light tracking-tight lg:mt-6 lg:text-[22px] lg:leading-tight">
                {step.title}
              </h3>

              {/* Panel that appears when the line reaches this step */}
              <div className="hero-panel mt-4 w-full max-w-[280px]">
                <StepPanel step={step} />
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Heading block */}
      <div className="mt-auto px-6 pt-24 lg:pl-[8%] lg:pt-40">
        <h1 className="max-w-3xl text-6xl font-light leading-[0.95] tracking-tight text-neutral-900 lg:text-8xl">
          {CONFIG.heading}
        </h1>
        <p className="mt-8 max-w-md text-lg leading-snug text-neutral-800">
          {CONFIG.subheading}
        </p>
        <div className="mt-8 flex items-center gap-8">
          <a
            href={CONFIG.primaryCta.href}
            className="rounded-lg px-5 py-3 text-sm font-medium text-white"
            style={{ backgroundColor: CONFIG.lineColor }}
          >
            {CONFIG.primaryCta.label}
          </a>
          <a
            href={CONFIG.secondaryCta.href}
            className="text-sm text-neutral-800"
          >
            {CONFIG.secondaryCta.label}
          </a>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  Panels                                                                    */
/* -------------------------------------------------------------------------- */
function StepPanel({ step }: { step: Step }) {
  if (step.panel === "prompt") {
    return (
      <div className="rounded-xl bg-[#fcfbf4] p-3.5 shadow-[0_24px_50px_-14px_rgba(40,40,20,0.3)] ring-1 ring-black/5">
        <p className="text-[13px] leading-snug text-neutral-800">
          {step.description}
        </p>
        <div className="mt-6 flex justify-end">
          <span
            className="grid size-6 place-items-center rounded-md text-white"
            style={{ backgroundColor: CONFIG.lineColor }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path
                d="M6 10V2M6 2L2.5 5.5M6 2l3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </div>
      </div>
    );
  }

  if (step.panel === "list" && step.card) {
    return (
      <div>
        <p className="mb-4 text-[13px] leading-snug text-neutral-700">
          {step.description}
        </p>
        <ul className="m-0 list-none space-y-2.5 p-0 font-mono text-[10.5px] uppercase tracking-wide">
          {step.card.rows.map((row) => (
            <li key={row.title} className="flex items-start gap-2">
              <span
                className="mt-px grid size-3.5 shrink-0 place-items-center rounded-full"
                style={{ color: CONFIG.lineColor }}
              >
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                  <path
                    d="M2 5.2L4.2 7.4 8 2.8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
              <span>
                <span className="block text-neutral-800">{row.title}</span>
                <span className="block text-neutral-400">{row.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (step.panel === "card" && step.card) {
    return (
      <div className="overflow-hidden rounded-2xl bg-[#1c1c1c] text-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]">
        <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className="size-2 rounded-full bg-white/20" />
          <span className="ml-2 text-[10px] text-white/40">
            {step.card.header}
          </span>
        </div>
        <div className="space-y-2 p-4">
          {step.card.rows.map((row) => (
            <div
              key={row.title}
              className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5"
            >
              <span className="size-7 shrink-0 rounded-lg bg-white/10" />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium">{row.title}</p>
                <p className="truncate text-[10px] text-white/40">{row.meta}</p>
              </div>
            </div>
          ))}
          <div className="mt-3 w-full rounded-full bg-white py-2 text-center text-xs font-medium text-black">
            {step.card.cta}
          </div>
        </div>
      </div>
    );
  }

  return null;
}
