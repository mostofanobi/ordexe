"use client";

import { useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { STEPS } from "./steps-section";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const STAGES = ["ACCOUNT", "STORE SETUP", "GO LIVE", "ORDERS"];

export default function StepsHero() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<SVGPathElement>(null);
  const progress = useRef<SVGPathElement>(null);

  useGSAP(
    () => {
      const rootEl = root.current;
      const railEl = rail.current;
      const trackEl = track.current;
      const progressEl = progress.current;
      if (!rootEl || !railEl || !trackEl || !progressEl) return;

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      let tween: gsap.core.Tween | undefined;

      const drawPath = () => {
        const bounds = railEl.getBoundingClientRect();
        const nodes = Array.from(
          railEl.querySelectorAll<HTMLElement>(".steps-hero-node"),
        );
        if (nodes.length !== STEPS.length) return;

        const points = nodes.map((node) => {
          const rect = node.getBoundingClientRect();
          return {
            x: rect.left - bounds.left + rect.width / 2,
            y: rect.top - bounds.top + rect.height / 2,
          };
        });
        const first = points[0];
        const second = points[1];
        const bend = Math.max(24, (second.x - first.x) * 0.35);
        const d = [
          `M 0 ${first.y}`,
          `H ${first.x}`,
          `C ${first.x + bend} ${first.y}, ${second.x - bend} ${second.y}, ${second.x} ${second.y}`,
          ...points.slice(2).map((point) => `H ${point.x}`),
          `H ${bounds.width}`,
        ].join(" ");

        trackEl.setAttribute("d", d);
        progressEl.setAttribute("d", d);
        const length = progressEl.getTotalLength();
        progressEl.style.strokeDasharray = `${length}`;

        tween?.kill();
        if (reduceMotion) {
          progressEl.style.strokeDashoffset = "0";
          return;
        }

        tween = gsap.fromTo(
          progressEl,
          { strokeDashoffset: length * 0.62 },
          {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: rootEl,
              start: "top top",
              end: "bottom top",
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          },
        );
      };

      drawPath();
      const observer = new ResizeObserver(() => {
        drawPath();
        ScrollTrigger.refresh();
      });
      observer.observe(railEl);
      document.fonts?.ready.then(drawPath);

      return () => {
        observer.disconnect();
        tween?.scrollTrigger?.kill();
      };
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative min-h-svh overflow-hidden bg-[#f2f1e7] px-6 pb-16 pt-10 text-neutral-950 sm:px-10 sm:pt-14 lg:px-16 lg:pb-20"
    >
      <div className="mx-auto flex min-h-[calc(100svh-8rem)] w-full max-w-7xl flex-col">
        <div
          ref={rail}
          className="relative h-32 shrink-0 sm:h-36"
          aria-label="Four steps to launch your store"
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
            fill="none"
          >
            <path
              ref={track}
              stroke="#dcdcd1"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
            <path
              ref={progress}
              stroke="#155bff"
              strokeLinecap="round"
              strokeWidth="2"
            />
          </svg>

          {STEPS.map((step, index) => (
            <div
              key={step.title}
              className={`steps-hero-node absolute z-10 ${
                index === 0 ? "top-2" : "top-[3.75rem]"
              }`}
              style={{ left: `${index === 0 ? 10 : 36 + (index - 1) * 26}%` }}
            >
              <span className="flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-neutral-300/80 bg-[#f2f1e7] px-3 py-1.5 font-mono text-[10px] font-medium tracking-wide text-neutral-700 sm:text-[11px]">
                <span className="text-[#155bff]">✦</span>
                <span className="hidden sm:inline">{STAGES[index]}</span>
                <span className="sm:hidden">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </span>
            </div>
          ))}
        </div>

        <div className="grid flex-1 items-center gap-12 pb-8 pt-2 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="max-w-xl">
            <p className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">
              Your store, step by step
            </p>
            <h1 className="text-[clamp(2.8rem,6.2vw,5.75rem)] font-medium leading-[0.98] tracking-[-0.065em]">
              From first sign-up to first order.
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-neutral-600 sm:text-lg">
              Everything you need to open your store, launch it, and keep every
              order moving.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/signup"
                className="rounded-xl bg-[#155bff] px-5 py-3 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Start for free
              </Link>
              <Link
                href="#steps"
                className="text-sm font-medium text-neutral-800 underline decoration-neutral-400 underline-offset-4 transition hover:decoration-neutral-900"
              >
                See all the steps
              </Link>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {STEPS.map((step, index) => (
              <article
                key={step.title}
                className="min-h-40 rounded-2xl border border-black/[0.07] bg-white/70 p-5 shadow-[0_12px_40px_rgba(30,32,28,0.04)] backdrop-blur-sm sm:p-6"
              >
                <p className="font-mono text-[11px] font-medium tracking-widest text-[#155bff]">
                  STEP {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="mt-4 text-xl font-medium tracking-tight sm:text-2xl">
                  {step.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {step.description}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
